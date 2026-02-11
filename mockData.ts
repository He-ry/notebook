
import { Notebook } from './types';

export const INITIAL_NOTEBOOKS: Notebook[] = [
  {
    id: '1',
    title: 'Medical Curriculum and Academic...',
    lastModified: '2025-02-11',
    thumbnail: 'https://picsum.photos/seed/med/400/200',
    isFeatured: true,
    sources: [
      { id: 's1', title: 'Biology Foundations.pdf', type: 'pdf', content: '...', date: '2024-03-10' },
      { id: 's2', title: 'Anatomy Guide.docx', type: 'doc', content: '...', date: '2024-03-12' }
    ],
    notes: [
      { id: 'n1', title: 'Key Medical Terms', content: 'Definitions of core terms from chapter 1...', color: 'bg-blue-50' }
    ],
    chatHistory: [
      { id: 'm1', role: 'assistant', text: '您好！我是您的医学课程 AI 研究助手。今天我能为您提供什么帮助？' }
    ]
  },
  {
    id: '2',
    title: 'Java Backend Engineer Resume',
    lastModified: '2025-02-11',
    thumbnail: 'https://picsum.photos/seed/java/400/200',
    isFeatured: true,
    sources: [],
    notes: [],
    chatHistory: []
  },
  {
    id: '3',
    title: '2025-2026 Academic Year Planning',
    lastModified: '2025-02-11',
    thumbnail: 'https://picsum.photos/seed/school/400/200',
    isFeatured: true,
    sources: [],
    notes: [],
    chatHistory: []
  },
  {
    id: '4',
    title: 'OpenAI Dev Day 23 Highlights',
    lastModified: '2025-02-11',
    thumbnail: 'https://picsum.photos/seed/openai/400/200',
    isFeatured: true,
    sources: [],
    notes: [],
    chatHistory: []
  },
  {
    id: '5',
    title: 'Personal Research: Quantum Computing',
    lastModified: '2025-02-10',
    isFeatured: false,
    sources: [],
    notes: [],
    chatHistory: []
  },
  {
    id: '6',
    title: 'Market Analysis Q1 2025',
    lastModified: '2025-01-20',
    isFeatured: false,
    sources: [],
    notes: [],
    chatHistory: []
  }
];
