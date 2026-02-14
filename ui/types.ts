
export interface Source {
  id: string;
  name: string;
  type: 'pdf' | 'text' | 'website' | 'image' | 'search' | 'doc';
  content: string;
  wordCount: number;
  originalData?: string; // Base64 or DataURL of the original file
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

export interface InsightTask {
  id: string;
  title: string;
  content: string;
  status: 'loading' | 'completed' | 'error';
  timestamp: string;
  toolType: string;
}

export interface Notebook {
  id: string;
  title: string;
  sources: Source[];
  messages: Message[];
}
