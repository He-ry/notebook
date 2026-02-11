
import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import NotebookDetail from './components/NotebookDetail';
import Login from './components/Login';
import { Notebook } from './types';
import { INITIAL_NOTEBOOKS } from './mockData';

const STORAGE_KEY = 'research_lm_notebooks';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // 从本地存储初始化数据，如果没有则使用 mockData
  const [notebooks, setNotebooks] = useState<Notebook[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved notebooks", e);
        return INITIAL_NOTEBOOKS;
      }
    }
    return INITIAL_NOTEBOOKS;
  });
  
  const [currentNotebookId, setCurrentNotebookId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // 每当 notebooks 改变时，同步到 localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notebooks));
  }, [notebooks]);

  const handleSelectNotebook = (id: string) => {
    setCurrentNotebookId(id);
  };

  const handleDeleteNotebook = (id: string) => {
    setNotebooks(prev => prev.filter(n => n.id !== id));
  };

  const handleCreateNotebook = () => {
    setIsCreating(true);
    // 模拟纯本地初始化的快速反馈
    setTimeout(() => {
      const newId = Math.random().toString(36).substr(2, 9);
      const newNotebook: Notebook = {
        id: newId,
        title: '新笔记本 ' + (notebooks.length + 1),
        lastModified: new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
        thumbnail: `https://picsum.photos/seed/${newId}/800/400`, // 离线时可能无法加载，但保留 URL 结构
        sources: [],
        notes: [],
        chatHistory: [
          { id: 'welcome', role: 'assistant', text: '这是一个全新的离线笔记本。您可以开始添加本地资料进行管理。' }
        ],
        isFeatured: false
      };
      setNotebooks(prev => [newNotebook, ...prev]);
      setCurrentNotebookId(newId);
      setIsCreating(false);
    }, 800);
  };

  const currentNotebook = notebooks.find(n => n.id === currentNotebookId);

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  if (isCreating) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white">
        <div className="w-16 h-16 relative">
           <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
           <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-6 text-gray-500 font-bold tracking-tight animate-pulse">正在准备您的本地研究空间...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-white">
      {currentNotebookId && currentNotebook ? (
        <NotebookDetail 
          notebook={currentNotebook} 
          onBack={() => setCurrentNotebookId(null)}
          onUpdateNotebook={(updated) => {
            setNotebooks(prev => prev.map(n => n.id === updated.id ? updated : n));
          }}
        />
      ) : (
        <Home 
          notebooks={notebooks} 
          onSelect={handleSelectNotebook} 
          onCreate={handleCreateNotebook}
          onDelete={handleDeleteNotebook}
        />
      )}
    </div>
  );
};

export default App;
