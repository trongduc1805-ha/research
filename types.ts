export interface User {
  id: number;
  username: string;
  fullName: string;
}

export interface ProjectTask {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  owner: string;
  description: string;
  dependencies: number[];
  userId?: number;
}

export interface ProjectPlan {
  tasks: ProjectTask[];
}

export interface ProjectDocument {
  id: number;
  name: string;
  type: 'pdf' | 'docx' | 'txt' | 'png' | 'jpeg' | 'xls' | 'csv' | 'other';
  uploadDate: string;
  size: string;
  fileContent: string; // URL of the file stored in Vercel Blob or Base64 for older data
  author?: string;
  userId?: number;
  source?: string;
  summaryText?: string;
  summaryFileContent?: string; // URL of the summary file or Base64
  summaryFileName?: string;
  notes?: string;
}

export interface ProjectDataSet {
  id: number;
  name: string;
  creationDate: string;
  recordCount: number;
  fileContent: string; // URL of the file stored in Vercel Blob or Base64 for older data
  author?: string;
  userId?: number;
  source?: string;
  notes?: string;
}

export enum TabOption {
  DASHBOARD = 'Bảng Điều Khiển',
  DOCUMENTS = 'Tài Liệu',
  DATA = 'Dữ Liệu',
  ANALYSIS_RESULTS = 'Kết Quả Phân Tích',
}

export interface ChatMessage {
  id: number;
  sender: 'user' | 'ai';
  text?: string;
  task?: Partial<ProjectTask>;
  isLoading?: boolean;
}