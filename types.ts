
import { MissionConfig } from './api/notebook';

export interface Source {
  id: string;
  title: string;
  type: 'pdf' | 'doc' | 'audio' | 'website' | 'text' | 'image';
  content: string;
  date: string;
  filePath?: string;
  fileSize?: number;
  parseStatus?: 'pending' | 'processing' | 'success' | 'failure';
  analysisStatus?: 'pending' | 'processing' | 'success' | 'failure';
  summary?: string | null;
  tags?: string[] | null;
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
  sources?: string[];
  likes?: number;
  dislikes?: number;
  messageId?: string;
}

export interface Notebook {
  id: string;
  title: string;
  lastModified: string;
  createdAt: string;
  thumbnail?: string;
  sources: Source[];
  notes: Note[];
  chatHistory: Message[];
  isFeatured?: boolean;
  sourcesCount?: number;
  missionConfig?: MissionConfig;
}

export interface BackendNotebook {
  id: string;
  name: string;
  isFeatured: number;
  cover: string;
  summary: string;
  noteCount: number;
  sourceCount: number;
  createdAt: string;
  updatedAt: string;
}

export function convertToNotebook(backend: BackendNotebook): Notebook {
  const notebookId = backend.id || `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  return {
    id: notebookId,
    title: backend.name || '未命名笔记本',
    lastModified: backend.updatedAt ? new Date(backend.updatedAt).toLocaleDateString('zh-CN').replace(/\//g, '-') : new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
    createdAt: backend.createdAt ? new Date(backend.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-') : new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
    thumbnail: backend.cover || `https://picsum.photos/seed/${notebookId}/800/400`,
    sources: [],
    notes: [],
    chatHistory: [
      { id: 'welcome', role: 'assistant', text: '欢迎使用 NotebookLM！' }
    ],
    isFeatured: backend.isFeatured === 1,
    sourcesCount: backend.sourceCount
  };
}
