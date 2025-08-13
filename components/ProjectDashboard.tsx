import React, { useState } from 'react';
import type { ProjectTask, User } from '../types';
import GanttChart from './GanttChart';
import TaskForm from './TaskForm';
import Chatbot from './Chatbot';

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
    </svg>
);

const EmptyStateIcon = () => (
    <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2-2H5a2 2 0 01-2-2z" />
    </svg>
);

const AiIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM8.5 12c.83 0 1.5-.67 1.5-1.5S9.33 9 8.5 9 7 9.67 7 10.5 7.67 12 8.5 12zm7 0c.83 0 1.5-.67 1.5-1.5S16.33 9 15.5 9 14 9.67 14 10.5s.67 1.5 1.5 1.5zm-4 3c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
    </svg>
);


const TaskList: React.FC<{ tasks: ProjectTask[], onDeleteTask: (id: number) => void, onEditTask: (task: ProjectTask) => void }> = ({ tasks, onDeleteTask, onEditTask }) => (
  <div className="bg-gray-800/50 p-4 rounded-lg mt-8">
    <h3 className="text-xl font-semibold text-white mb-4">Chi Tiết Công Việc</h3>
    {tasks.length > 0 ? (
        <ul className="divide-y divide-gray-700">
        {tasks.map(task => (
            <li key={task.id} className="py-4 group">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                    <p className="text-md font-medium text-green-400">{task.name}</p>
                    <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                    </div>
                    <div className="text-right ml-4 flex-shrink-0 flex items-center gap-2">
                        <div>
                            <p className="text-sm font-medium text-gray-200">{task.owner}</p>
                            <div className="flex items-center justify-end text-sm text-gray-400 mt-1">
                                <CalendarIcon />
                                <span className="ml-1.5">{task.startDate} &rarr; {task.endDate}</span>
                            </div>
                        </div>
                        <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={() => onEditTask(task)}
                                className="text-gray-500 hover:text-sky-400 p-2 rounded-full hover:bg-gray-700"
                                title="Chỉnh sửa công việc"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                                    <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <button 
                                onClick={() => onDeleteTask(task.id)}
                                className="text-gray-500 hover:text-red-400 p-2 rounded-full hover:bg-gray-700"
                                title="Xóa công việc"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </li>
        ))}
        </ul>
    ) : (
        <div className="text-center py-8 text-gray-500">
            <EmptyStateIcon />
            <p className="mt-4 font-semibold">Chưa có công việc nào</p>
            <p className="text-sm mt-1">Bắt đầu bằng cách nhấn "Thêm Công Việc Mới" hoặc dùng AI.</p>
        </div>
    )}
  </div>
);

interface ProjectDashboardProps {
  user: User;
  allUsers: User[];
  tasks: ProjectTask[];
  onAddTask: (task: Partial<Omit<ProjectTask, 'id' | 'dependencies' | 'userId'>>) => void;
  onUpdateTask: (task: ProjectTask) => void;
  onDeleteTask: (id: number) => void;
}

const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ user, allUsers, tasks, onAddTask, onUpdateTask, onDeleteTask }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleOpenAddTaskForm = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };
  
  const handleOpenEditTaskForm = (task: ProjectTask) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };
  
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = (taskData: Omit<ProjectTask, 'dependencies'>) => {
    if ('id' in taskData) {
        onUpdateTask(taskData as ProjectTask);
    } else {
        onAddTask(taskData);
    }
    handleCloseForm();
  }

  return (
    <div className="relative min-h-[calc(100vh-12rem)]">
        {isFormOpen && <TaskForm user={user} allUsers={allUsers} taskToEdit={editingTask} onSubmit={handleFormSubmit} onCancel={handleCloseForm} />}
        {isChatOpen && <Chatbot user={user} onAddTask={onAddTask} onClose={() => setIsChatOpen(false)} />}

        <div className="flex justify-end items-center mb-6 gap-3">
            <button 
                onClick={handleOpenAddTaskForm}
                className="bg-green-500 text-black font-bold py-3 px-6 rounded-full shadow-lg hover:bg-green-400 transition transform hover:scale-105"
            >
                Thêm Công Việc Mới
            </button>
        </div>
        <GanttChart tasks={tasks} />
        <TaskList tasks={tasks} onDeleteTask={onDeleteTask} onEditTask={handleOpenEditTaskForm} />

        <div className="fixed bottom-8 right-8 z-40">
            <button
                onClick={() => setIsChatOpen(true)}
                className="bg-green-500 text-black rounded-full p-4 shadow-lg hover:bg-green-400 transition transform hover:scale-110"
                title="Tạo công việc với AI"
            >
                <AiIcon />
            </button>
        </div>
    </div>
  );
};

export default ProjectDashboard;