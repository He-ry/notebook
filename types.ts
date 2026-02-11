
export interface Source {
  id: string;
  title: string;
  type: 'pdf' | 'doc' | 'link' | 'text';
  content: string;
  date: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  color?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: string[]; // IDs of referenced sources
}

export interface Notebook {
  id: string;
  title: string;
  lastModified: string;
  thumbnail?: string;
  sources: Source[];
  notes: Note[];
  chatHistory: Message[];
  isFeatured?: boolean;
}
