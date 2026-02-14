
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams, useLocation, Navigate } from 'react-router-dom';
import Home from './components/Home';
import NotebookDetail from './components/NotebookDetail';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import { Notebook, convertToNotebook } from './types';
import { notebookApi } from './api/notebook';
import { ToastProvider, useToast } from './components/Toast';

const PAGE_SIZE = 6;
const LOGIN_KEY = 'research_lm_is_logged_in';

const HomePage: React.FC<{
  featuredNotebooks: Notebook[];
  recentNotebooks: Notebook[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onLoadMore: () => void;
  pagination: { total: number; pages: number; currentPage: number; hasMore: boolean; isLoading: boolean };
  isLoadingFeatured: boolean;
}> = ({ featuredNotebooks, recentNotebooks, onSelect, onCreate, onDelete, onLoadMore, pagination, isLoadingFeatured }) => {
  if (isLoadingFeatured && recentNotebooks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white">
        <div className="w-16 h-16 relative">
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-6 text-gray-500 font-bold tracking-tight animate-pulse">正在加载笔记本...</p>
      </div>
    );
  }

  return (
    <Home
      featuredNotebooks={featuredNotebooks}
      recentNotebooks={recentNotebooks}
      onSelect={onSelect}
      onCreate={onCreate}
      onDelete={onDelete}
      onLoadMore={onLoadMore}
      pagination={pagination}
    />
  );
};

const NotebookPage: React.FC<{
  notebooks: { [key: string]: Notebook };
  onUpdateNotebook: (id: string, updated: Notebook | ((prev: Notebook) => Notebook)) => void;
}> = ({ notebooks, onUpdateNotebook }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [notebook, setNotebook] = useState<Notebook | null>(notebooks[id!] || null);

  useEffect(() => {
    if (!id) {
      navigate('/');
      return;
    }

    if (notebooks[id]) {
      setNotebook(notebooks[id]);
      return;
    }

    const fetchNotebook = async () => {
      setIsLoading(true);
      try {
        const vo = await notebookApi.getNotebookById(id);
        const repoList = await notebookApi.getRepositoryList(id);
        const messages = await notebookApi.getConversationMessages(id);
        
        const sources: any[] = repoList.map(repo => ({
          id: repo.id,
          title: repo.name,
          type: repo.type as any,
          content: repo.content || '',
          date: new Date(repo.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-'),
          filePath: repo.filePath,
          parseStatus: repo.parseStatus,
          analysisStatus: repo.analysisStatus,
          summary: repo.summary,
          tags: repo.tags
        }));

        const chatHistory = messages.length > 0 
          ? messages.map(m => ({
              id: m.id,
              role: m.role as 'user' | 'assistant',
              text: m.text,
              likes: m.likes,
              dislikes: m.dislikes,
              messageId: m.messageId
            }))
          : [];

        const loadedNotebook: Notebook = {
          id: vo.id,
          title: vo.name || '未命名笔记本',
          lastModified: vo.updatedAt ? new Date(vo.updatedAt).toLocaleDateString('zh-CN').replace(/\//g, '-') : new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
          createdAt: vo.createdAt ? new Date(vo.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-') : new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
          thumbnail: vo.cover || `https://picsum.photos/seed/${vo.id}/800/400`,
          sources,
          notes: [],
          chatHistory,
          isFeatured: vo.isFeatured === 1,
          sourcesCount: vo.sourceCount,
          missionConfig: vo.missionConfig
        };

        setNotebook(loadedNotebook);
        onUpdateNotebook(id, loadedNotebook);
      } catch (error: any) {
        if (error.message === '系统异常') {
          showToast('系统异常', 'error');
        } else {
          showToast(error.message || '获取笔记本详情失败', 'error');
        }
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotebook();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white">
        <div className="w-16 h-16 relative">
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-6 text-gray-500 font-bold tracking-tight animate-pulse">正在加载笔记本...</p>
      </div>
    );
  }

  if (!notebook) {
    return null;
  }

  return (
    <NotebookDetail
      notebook={notebook}
      onBack={() => navigate('/')}
      onUpdateNotebook={(updated) => {
        setNotebook(prev => {
          const baseNotebook = prev || notebook;
          const newNotebook = typeof updated === 'function' 
            ? updated(baseNotebook) 
            : updated;
          onUpdateNotebook(notebook.id, newNotebook);
          return newNotebook;
        });
      }}
    />
  );
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem(LOGIN_KEY) === 'true';
  
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  if (isLoggedIn) {
    return null;
  }

  return <Login onLogin={() => {
    localStorage.setItem(LOGIN_KEY, 'true');
    navigate('/', { replace: true });
  }} />;
};

const LandingPageRoute: React.FC = () => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem(LOGIN_KEY) === 'true';
  
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  if (!isLoggedIn) {
    return null;
  }

  return <LandingPage onStart={() => navigate('/', { replace: true })} />;
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isLoggedIn = localStorage.getItem(LOGIN_KEY) === 'true';
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isCreating, setIsCreating] = useState(false);
  const [featuredNotebooks, setFeaturedNotebooks] = useState<Notebook[]>([]);
  const [recentNotebooks, setRecentNotebooks] = useState<Notebook[]>([]);
  const [notebooksMap, setNotebooksMap] = useState<{ [key: string]: Notebook }>({});
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    currentPage: 1,
    hasMore: false,
    isLoading: false
  });

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await notebookApi.getFeatured();
        setFeaturedNotebooks(data.map(convertToNotebook));
      } catch (error: any) {
        if (error.message === '系统异常') {
          showToast('系统异常', 'error');
        }
      } finally {
        setIsLoadingFeatured(false);
      }
    };

    fetchFeatured();
  }, []);

  useEffect(() => {
    const fetchRecent = async (page: number = 1) => {
      setPagination(prev => ({ ...prev, isLoading: true }));

      try {
        const result = await notebookApi.getNotebooksByPage(page, PAGE_SIZE);
        if (!result.items || !Array.isArray(result.items)) {
          throw new Error('数据格式错误');
        }
        const converted = result.items.map(convertToNotebook);

        if (page === 1) {
          setRecentNotebooks(converted);
        } else {
          setRecentNotebooks(prev => [...prev, ...converted]);
        }

        setPagination({
          total: result.total,
          pages: result.pages,
          currentPage: result.current_page,
          hasMore: result.current_page < result.pages,
          isLoading: false
        });
      } catch (error: any) {
        if (error.message === '系统异常') {
          showToast('系统异常', 'error');
        }
        setPagination(prev => ({ ...prev, isLoading: false }));
      }
    };

    fetchRecent(1);
  }, []);

  const handleLoadMore = () => {
    if (pagination.hasMore && !pagination.isLoading) {
      const nextPage = pagination.currentPage + 1;

      setPagination(prev => ({ ...prev, isLoading: true }));

      notebookApi.getNotebooksByPage(nextPage, PAGE_SIZE)
        .then(result => {
          if (!result.items || !Array.isArray(result.items)) {
            throw new Error('数据格式错误');
          }
          const converted = result.items.map(convertToNotebook);
          setRecentNotebooks(prev => [...prev, ...converted]);

          setPagination({
            total: result.total,
            pages: result.pages,
            currentPage: result.current_page,
            hasMore: result.current_page < result.pages,
            isLoading: false
          });
        })
        .catch((error: any) => {
          if (error.message === '系统异常') {
            showToast('系统异常', 'error');
          }
          setPagination(prev => ({ ...prev, isLoading: false }));
        });
    }
  };

  const handleSelectNotebook = (id: string) => {
    navigate(`/notebook/${id}`);
  };

  const handleDeleteNotebook = async (id: string) => {
    try {
      await notebookApi.deleteNotebook(id);
      setRecentNotebooks(prev => prev.filter(n => n.id !== id));
      setFeaturedNotebooks(prev => prev.filter(n => n.id !== id));
      setNotebooksMap(prev => {
        const newMap = { ...prev };
        delete newMap[id];
        return newMap;
      });
      showToast('删除成功', 'success');
    } catch (error: any) {
      if (error.message === '系统异常') {
        showToast('系统异常', 'error');
      } else {
        showToast(error.message || '删除失败', 'error');
      }
    }
  };

  const handleCreateNotebook = async () => {
    setIsCreating(true);
    try {
      const vo = await notebookApi.createNotebook();
      const notebookId = vo.id || `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newNotebook: Notebook = {
        id: notebookId,
        title: vo.name || '未命名笔记本',
        lastModified: vo.updatedAt ? new Date(vo.updatedAt).toLocaleDateString('zh-CN').replace(/\//g, '-') : new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
        createdAt: vo.createdAt ? new Date(vo.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-') : new Date().toLocaleDateString('zh-CN').replace(/\//g, '-'),
        thumbnail: vo.cover || `https://picsum.photos/seed/${notebookId}/800/400`,
        sources: [],
        notes: [],
        chatHistory: [],
        isFeatured: vo.isFeatured === 1,
        sourcesCount: vo.sourceCount
      };
      setRecentNotebooks(prev => [newNotebook, ...prev]);
      setNotebooksMap(prev => ({ ...prev, [notebookId]: newNotebook }));
      navigate(`/notebook/${notebookId}`);
    } catch (error: any) {
      if (error.message === '系统异常') {
        showToast('系统异常', 'error');
      } else {
        showToast(error.message || '创建笔记本失败', 'error');
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateNotebook = (id: string, updated: Notebook | ((prev: Notebook) => Notebook)) => {
    setNotebooksMap(prev => {
      const current = prev[id];
      if (!current) return prev;
      const newNotebook = typeof updated === 'function' ? updated(current) : updated;
      return { ...prev, [id]: newNotebook };
    });
    setRecentNotebooks(prev => prev.map(n => {
      if (n.id !== id) return n;
      const notebook = notebooksMap[id];
      if (!notebook) return n;
      return typeof updated === 'function' ? updated(notebook) : updated;
    }));
    setFeaturedNotebooks(prev => prev.map(n => {
      if (n.id !== id) return n;
      const notebook = notebooksMap[id];
      if (!notebook) return n;
      return typeof updated === 'function' ? updated(notebook) : updated;
    }));
  };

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
    <div className="min-h-screen w-screen bg-white">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/landing" element={<LandingPageRoute />} />
        <Route path="/" element={
          <ProtectedRoute>
            <div className="h-screen overflow-hidden">
              <HomePage
                featuredNotebooks={featuredNotebooks}
                recentNotebooks={recentNotebooks}
                onSelect={handleSelectNotebook}
                onCreate={handleCreateNotebook}
                onDelete={handleDeleteNotebook}
                onLoadMore={handleLoadMore}
                pagination={pagination}
                isLoadingFeatured={isLoadingFeatured}
              />
            </div>
          </ProtectedRoute>
        } />
        <Route path="/notebook/:id" element={
          <ProtectedRoute>
            <div className="h-screen overflow-hidden">
              <NotebookPage
                notebooks={notebooksMap}
                onUpdateNotebook={handleUpdateNotebook}
              />
            </div>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
