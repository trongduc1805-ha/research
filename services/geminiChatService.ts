
import type { ProjectTask } from '../types';

export async function generateTaskFromPrompt(prompt: string, userName: string): Promise<{ task?: Partial<ProjectTask>; reply?: string }> {
  // Dynamically import the library only when the function is called to prevent app crash on load.
  const { GoogleGenAI, Type } = await import('@google/genai');
    
  // Define schema inside the function to use the dynamically imported `Type`.
  const taskSchema = {
    type: Type.OBJECT,
    properties: {
      task: {
        type: Type.OBJECT,
        description: "Thông tin chi tiết về công việc được tạo.",
        properties: {
          name: { type: Type.STRING, description: "Tên của công việc." },
          owner: { type: Type.STRING, description: "Người được giao thực hiện công việc." },
          startDate: { type: Type.STRING, description: "Ngày bắt đầu công việc, định dạng YYYY-MM-DD." },
          endDate: { type: Type.STRING, description: "Ngày kết thúc công việc, định dạng YYYY-MM-DD." },
          description: { type: Type.STRING, description: "Mô tả ngắn gọn về công việc." },
        },
        required: ["name", "owner", "startDate", "endDate"],
      },
      reply: {
          type: Type.STRING,
          description: "Phản hồi bằng văn bản cho người dùng nếu không thể tạo công việc hoặc cần thêm thông tin.",
      }
    },
  };

  // Lazily initialize the client and check for API Key at runtime.
  // The execution environment is expected to provide `process.env.API_KEY`.
  if (typeof process === 'undefined' || !process.env.API_KEY) {
    console.error("API_KEY is not available in process.env. The application cannot connect to the AI service.");
    return { reply: "Lỗi cấu hình: Không thể kết nối với dịch vụ AI. Vui lòng kiểm tra lại cấu hình môi trường." };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const currentDate = new Date().toISOString().split('T')[0];

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: `Bạn là một trợ lý quản lý nghiên cứu AI. Nhiệm vụ của bạn là giúp người dùng tạo công việc từ các yêu cầu bằng ngôn ngữ tự nhiên. 
            Hôm nay là ngày ${currentDate}. Bạn phải diễn giải các ngày tương đối (ví dụ: "ngày mai", "tuần sau") thành định dạng YYYY-MM-DD.
            Người dùng hiện tại tên là ${userName}. Nếu không có người phụ trách nào được chỉ định trong yêu cầu, hãy tự động gán công việc cho ${userName}.
            Nếu bạn có thể tạo một công việc, hãy điền vào đối tượng 'task'.
            Nếu bạn không thể tạo một công việc hoặc cần thêm thông tin, hãy điền vào trường 'reply' để hỏi người dùng.
            Luôn trả lời bằng tiếng Việt.`,
            responseMimeType: "application/json",
            responseSchema: taskSchema,
        },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        return { reply: "Rất tiếc, tôi không thể xử lý yêu cầu của bạn lúc này." };
    }
    
    const parsed = JSON.parse(jsonText);
    
    if (parsed.task) {
        return { task: parsed.task };
    }
    if (parsed.reply) {
        return { reply: parsed.reply };
    }
    
    return { reply: "Tôi chưa hiểu ý bạn. Bạn có thể diễn đạt khác được không?" };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return { reply: "Đã có lỗi xảy ra khi kết nối với AI. Vui lòng thử lại sau." };
  }
}