
import React, { useState, useRef, useEffect } from 'react';
import { generateTaskFromPrompt } from '../services/geminiChatService';
import type { ChatMessage, ProjectTask, User } from '../types';

const SendIcon = () => (<svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>);

interface ChatbotProps {
  user: User;
  onClose: () => void;
  onAddTask: (task: Partial<Omit<ProjectTask, 'id' | 'dependencies' | 'userId'>>) => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ user, onClose, onAddTask }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, sender: 'ai', text: `Chào ${user.fullName}! Bạn muốn tạo công việc gì? Hãy mô tả chi tiết nhé.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', isLoading: true }]);

    try {
      const aiResponse = await generateTaskFromPrompt(input, user.fullName);
      setMessages(prev => prev.slice(0, -1)); // Remove loading indicator

      if (aiResponse.task) {
        onAddTask(aiResponse.task);
        const confirmationMessage: ChatMessage = {
          id: Date.now(),
          sender: 'ai',
          text: `Đã tạo công việc "${aiResponse.task.name}".`,
          task: aiResponse.task,
        };
        setMessages(prev => [...prev, confirmationMessage]);
      } else if (aiResponse.reply) {
        const replyMessage: ChatMessage = {
          id: Date.now(),
          sender: 'ai',
          text: aiResponse.reply,
        };
        setMessages(prev => [...prev, replyMessage]);
      } else {
        throw new Error('Invalid response from AI');
      }
    } catch (error) {
      console.error('Error with AI:', error);
      setMessages(prev => prev.slice(0, -1));
      const errorMessage: ChatMessage = {
        id: Date.now(),
        sender: 'ai',
        text: 'Rất tiếc, đã có lỗi xảy ra. Vui lòng thử lại.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-8 bg-gray-800 w-96 h-[32rem] rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-700">
      <header className="flex items-center justify-between p-4 border-b border-gray-700">
        <h3 className="font-bold text-white text-lg">Trợ lý AI</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
      </header>
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map(msg => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-lg px-4 py-2 max-w-xs ${msg.sender === 'user' ? 'bg-green-500 text-black' : 'bg-gray-700 text-white'}`}>
              {msg.isLoading ? (
                <div className="flex items-center space-x-1">
                  <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                </div>
              ) : (
                <p>{msg.text}</p>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center bg-gray-700 rounded-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Nhắn tin cho AI..."
            className="flex-1 bg-transparent px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
            disabled={isLoading}
          />
          <button onClick={handleSend} disabled={isLoading} className="p-2 text-green-500 disabled:text-gray-500">
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;