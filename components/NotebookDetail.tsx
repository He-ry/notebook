
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Notebook, Source, Note, Message } from '../types';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import StudioArea from './StudioArea';
import SourceModal from './SourceModal';
import { notebookApi } from '../api/notebook';
import { useToast } from './Toast';
import { Menu, X, Headphones, FileText, MessageSquare } from 'lucide-react';

interface NotebookDetailProps {
  notebook: Notebook;
  onBack: () => void;
  onUpdateNotebook: (nb: Notebook | ((prev: Notebook) => Notebook)) => void;
}

const MIN_SIDEBAR_WIDTH = 200;
const MAX_SIDEBAR_WIDTH = 500;
const MIN_STUDIO_WIDTH = 200;
const MAX_STUDIO_WIDTH = 600;

const NotebookDetail: React.FC<NotebookDetailProps> = ({ notebook, onBack, onUpdateNotebook }) => {
  const { showToast } = useToast();
  const [showSourceModal, setShowSourceModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isStudioOpen, setIsStudioOpen] = useState(true);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSuccessExiting, setIsSuccessExiting] = useState(false);
  const [editingTitle, setEditingTitle] = useState(notebook.title);
  const [isUpdatingTitle, setIsUpdatingTitle] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [studioWidth, setStudioWidth] = useState(380);
  const [isDraggingSidebar, setIsDraggingSidebar] = useState(false);
  const [isDraggingStudio, setIsDraggingStudio] = useState(false);
  const [viewSource, setViewSource] = useState<Source | null>(null);
  const [isViewSourceExiting, setIsViewSourceExiting] = useState(false);
  const [hasCalledSummary, setHasCalledSummary] = useState(false);
  const [streamingContent, setStreamingContent] = useState<string>('');
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [summaryStatus, setSummaryStatus] = useState<number>(-1);
  const [studioRefreshKey, setStudioRefreshKey] = useState(0);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobileStudioOpen, setIsMobileStudioOpen] = useState(false);
  const notebookRef = useRef(notebook);
  const containerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const summaryPollingRef = useRef<NodeJS.Timeout | null>(null);

  const handleSummaryResult = (result: { name: string; totalSummary: string; count: number; questions: string[]; summaryStatus: number }) => {
    console.log('总结结果:', result);
    setSummaryStatus(result.summaryStatus);

    if (result.summaryStatus === 2 && result.totalSummary) {
      setHasCalledSummary(true);
      if (result.questions && result.questions.length > 0) {
        setSuggestedQuestions(result.questions);
      }
      const summaryMsg: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        text: result.totalSummary
      };
      onUpdateNotebook((prev: Notebook) => ({
        ...prev,
        chatHistory: [summaryMsg, ...(prev.chatHistory || [])]
      }));
      setSuccessMessage('资料分析完成，已生成总结');
      if (summaryPollingRef.current) {
        clearInterval(summaryPollingRef.current);
        summaryPollingRef.current = null;
      }
    } else if (result.summaryStatus === 1) {
      if (!summaryPollingRef.current) {
        summaryPollingRef.current = setInterval(async () => {
          try {
            const pollResult = await notebookApi.getSummaryWithQuestions(notebook.id);
            handleSummaryResult(pollResult);
          } catch (err) {
            console.error('轮询总结状态失败:', err);
          }
        }, 3000);
      }
    } else if (result.summaryStatus === 3) {
      setSuccessMessage('总结生成失败，请稍后重试');
      if (summaryPollingRef.current) {
        clearInterval(summaryPollingRef.current);
        summaryPollingRef.current = null;
      }
    }
  };

  useEffect(() => {
    return () => {
      if (summaryPollingRef.current) {
        clearInterval(summaryPollingRef.current);
      }
    };
  }, []);

  useEffect(() => {
    notebookRef.current = notebook;
    setEditingTitle(notebook.title);
  }, [notebook]);

  useEffect(() => {
    const pendingSources = notebook.sources.filter(s => {
      const parsePending = s.parseStatus === 'pending' || s.parseStatus === 'processing';
      const analysisPending = s.analysisStatus === 'pending' || s.analysisStatus === 'processing';
      return parsePending || analysisPending;
    });
    
    const hasExistingChat = notebook.chatHistory && notebook.chatHistory.length > 0;
    const firstMessage = notebook.chatHistory && notebook.chatHistory[0];
    const hasExistingSummary = firstMessage && firstMessage.role === 'assistant' && firstMessage.text && firstMessage.text.length > 100;
    
    console.log('=== 总结调用检查 ===');
    console.log('pendingSources:', pendingSources.length);
    console.log('notebook.sources.length:', notebook.sources.length);
    console.log('hasCalledSummary:', hasCalledSummary);
    console.log('hasExistingChat:', hasExistingChat);
    console.log('hasExistingSummary:', hasExistingSummary);
    console.log('sources analysisStatus:', notebook.sources.map(s => ({ id: s.id, status: s.analysisStatus })));
    
    if (pendingSources.length === 0) {
      if (notebook.sources.length > 0 && !hasCalledSummary && !hasExistingSummary) {
        const allAnalysisSuccess = notebook.sources.every(s => s.analysisStatus === 'success');
        console.log('allAnalysisSuccess:', allAnalysisSuccess);
        if (allAnalysisSuccess) {
          console.log('所有资料分析完成，调用一键总结接口');
          notebookApi.getSummaryWithQuestions(notebook.id)
            .then(result => {
              handleSummaryResult(result);
            })
            .catch(err => {
              console.error('一键总结失败:', err);
            });
        }
      }
      return;
    }
    
    console.log('发现待处理资料，启动轮询:', pendingSources.map(s => s.id));
    
    const checkAllStatus = async () => {
      try {
        const repoList = await notebookApi.getRepositoryList(notebook.id);
        const currentNotebook = notebookRef.current;
        let hasChanges = false;
        
        const updatedSources = currentNotebook.sources.map(source => {
          const repo = repoList.find(r => r.id === source.id);
          if (repo) {
            const parseStatus = repo.parseStatus;
            const analysisStatus = repo.analysisStatus;
            const summary = repo.summary;
            const tags = repo.tags;
            
            if (source.parseStatus !== parseStatus || source.analysisStatus !== analysisStatus || source.summary !== summary || source.tags !== tags) {
              hasChanges = true;
              return { ...source, parseStatus, analysisStatus, summary, tags };
            }
          }
          return source;
        });
        
        if (hasChanges) {
          onUpdateNotebook({
            ...currentNotebook,
            sources: updatedSources
          });
        }
        
        const stillPending = updatedSources.some(s => {
          const parsePending = s.parseStatus === 'pending' || s.parseStatus === 'processing';
          const analysisPending = s.analysisStatus === 'pending' || s.analysisStatus === 'processing';
          return parsePending || analysisPending;
        });
        
        if (stillPending) {
          setTimeout(checkAllStatus, 5000);
        } else {
          console.log('所有资料处理完成，停止轮询');
          const allAnalysisSuccess = updatedSources.every(s => s.analysisStatus === 'success');
          const currentChatHistory = notebookRef.current.chatHistory;
          const currentFirstMessage = currentChatHistory && currentChatHistory[0];
          const currentHasExistingSummary = currentFirstMessage && currentFirstMessage.role === 'assistant' && currentFirstMessage.text && currentFirstMessage.text.length > 100;
          if (allAnalysisSuccess && updatedSources.length > 0 && !currentHasExistingSummary) {
            console.log('所有资料分析成功，调用一键总结接口');
            notebookApi.getSummaryWithQuestions(notebook.id)
              .then(result => {
                handleSummaryResult(result);
              })
              .catch(err => {
                console.error('一键总结失败:', err);
              });
          }
        }
      } catch (error) {
        console.error('检查状态失败:', error);
        setTimeout(checkAllStatus, 5000);
      }
    };
    
    const timer = setTimeout(checkAllStatus, 5000);
    return () => clearTimeout(timer);
  }, [notebook.id, notebook.sources.length, hasCalledSummary, notebook.sources.filter(s => 
    s.parseStatus === 'pending' || s.parseStatus === 'processing' || 
    s.analysisStatus === 'pending' || s.analysisStatus === 'processing'
  ).map(s => s.id).join(',')]);

  useEffect(() => {
    if (successMessage) {
      setIsSuccessExiting(false);
      const timer = setTimeout(() => {
        setIsSuccessExiting(true);
        setTimeout(() => {
          setSuccessMessage(null);
          setIsSuccessExiting(false);
        }, 300);
      }, 2700);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleSidebarDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingSidebar(true);
  }, []);

  const handleStudioDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingStudio(true);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSidebar && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const newWidth = e.clientX - containerRect.left;
        const clampedWidth = Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, newWidth));
        setSidebarWidth(clampedWidth);
      }
      if (isDraggingStudio && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const newWidth = containerRect.right - e.clientX;
        const clampedWidth = Math.max(MIN_STUDIO_WIDTH, Math.min(MAX_STUDIO_WIDTH, newWidth));
        setStudioWidth(clampedWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingSidebar(false);
      setIsDraggingStudio(false);
    };

    if (isDraggingSidebar || isDraggingStudio) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDraggingSidebar, isDraggingStudio]);

  const handleTitleBlur = async () => {
    const newTitle = editingTitle.trim();
    if (!newTitle || newTitle === notebook.title) {
      setEditingTitle(notebook.title);
      return;
    }
    
    setIsUpdatingTitle(true);
    try {
      await notebookApi.updateNotebook(notebook.id, newTitle);
      onUpdateNotebook({ ...notebook, title: newTitle });
      setSuccessMessage('标题已更新');
    } catch (error: any) {
      setEditingTitle(notebook.title);
      console.error('更新标题失败:', error);
    } finally {
      setIsUpdatingTitle(false);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    }
  };

  const handleAddSource = (source: Source) => {
    const newSource = { ...source, parseStatus: 'processing' as const };
    onUpdateNotebook({
      ...notebook,
      sources: [...notebook.sources, newSource],
      sourcesCount: (notebook.sourcesCount || 0) + 1
    });
    setShowSourceModal(false);
    setSuccessMessage('资料上传成功，正在解析...');
    setTimeout(() => setSuccessMessage(null), 3000);

    const sourceId = source.id;
    const notebookId = notebook.id;
    
    const checkStatus = async () => {
      try {
        console.log('轮询检查状态, notebookId:', notebookId, 'sourceId:', sourceId);
        const repoList = await notebookApi.getRepositoryList(notebookId);
        const repo = repoList.find(r => r.id === sourceId);
        console.log('找到的资料:', repo);
        
        if (repo) {
          const currentNotebook = notebookRef.current;
          const currentSource = currentNotebook.sources.find(s => s.id === sourceId);
          
          const parseStatus = repo.parseStatus;
          const analysisStatus = repo.analysisStatus;
          const summary = repo.summary;
          const tags = repo.tags;
          
          const parseDone = parseStatus === 'success' || parseStatus === 'failure';
          const analysisDone = analysisStatus === 'success' || analysisStatus === 'failure';
          
          if (currentSource?.parseStatus !== parseStatus || currentSource?.analysisStatus !== analysisStatus || currentSource?.summary !== summary || currentSource?.tags !== tags) {
            console.log('状态变化，更新:', { parseStatus, analysisStatus, summary, tags });
            const updatedSources = currentNotebook.sources.map(s => 
              s.id === sourceId ? { ...s, parseStatus, analysisStatus, summary, tags } : s
            );
            onUpdateNotebook({
              ...currentNotebook,
              sources: updatedSources
            });
            
            if (analysisStatus === 'success' && currentSource?.analysisStatus !== 'success') {
              setSuccessMessage('AI分析完成');
              setTimeout(() => setSuccessMessage(null), 3000);
            }
          }
          
          if (parseDone && analysisDone) {
            console.log('解析和分析都完成，停止轮询');
            return;
          }
        }
        
        console.log('继续轮询...');
        setTimeout(checkStatus, 5000);
      } catch (error) {
        console.error('检查状态失败:', error);
        setTimeout(checkStatus, 5000);
      }
    };

    setTimeout(checkStatus, 5000);
  };

  const handleToggleSourceSelection = (id: string) => {
    setSelectedSourceIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleSendMessage = async (text: string) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    const assistantId = (Date.now() + 1).toString();
    const initialAssistantMsg: Message = { 
      id: assistantId, 
      role: 'assistant', 
      text: '',
    };
    
    const initialHistory = [...notebook.chatHistory, userMsg, initialAssistantMsg];
    onUpdateNotebook({
      ...notebook,
      chatHistory: initialHistory
    });

    setStreamingMessageId(assistantId);
    setStreamingContent('');

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const fullContent = await notebookApi.chat(notebook.id, text, (result) => {
        if (abortController.signal.aborted) return;
        setStreamingContent(result);
      }, abortController.signal, selectedSourceIds.length > 0 ? selectedSourceIds : null);
      
      if (abortController.signal.aborted) return;

      onUpdateNotebook((prev: Notebook) => ({
        ...prev,
        chatHistory: prev.chatHistory.map(m => 
          m.id === assistantId ? { ...m, text: fullContent } : m
        )
      }));
      
      setStreamingContent('');
      setStreamingMessageId(null);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return;
      }
      console.error('对话失败:', error);
      const errorMessage = error.message || '抱歉，发生了错误，请稍后重试。';
      showToast(errorMessage, 'error');
      onUpdateNotebook((prev: Notebook) => ({
        ...prev,
        chatHistory: prev.chatHistory.map(m => 
          m.id === assistantId ? { ...m, text: `抱歉，发生了错误：${errorMessage}` } : m
        )
      }));
      setStreamingContent('');
      setStreamingMessageId(null);
    } finally {
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleClearConversation = () => {
    setShowDeleteConfirm(true);
  };

  const handleLikeMessage = async (messageId: string, isLike: boolean) => {
    try {
      const result = await notebookApi.likeMessage(messageId, isLike);
      onUpdateNotebook((prev: Notebook) => ({
        ...prev,
        chatHistory: prev.chatHistory.map(m => 
          m.messageId === messageId 
            ? { ...m, likes: result.likes, dislikes: result.dislikes }
            : m
        )
      }));
    } catch (error) {
      console.error('点赞/点踩失败:', error);
      showToast('操作失败', 'error');
    }
  };

  const handleAddToNote = async (messageId: string | undefined, text: string) => {
    if (!messageId) {
      showToast('无法添加：消息ID不存在', 'error');
      return;
    }
    try {
      const result = await notebookApi.saveToNote(notebook.id, messageId);
      showToast('已添加到笔记', 'success');
      setStudioRefreshKey(prev => prev + 1);
    } catch (error) {
      console.error('添加到笔记失败:', error);
      showToast('添加到笔记失败', 'error');
    }
  };

  const confirmClearConversation = async () => {
    setShowDeleteConfirm(false);
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    setStreamingContent('');
    setStreamingMessageId(null);

    try {
      await notebookApi.clearConversation(notebook.id);
      onUpdateNotebook({
        ...notebook,
        chatHistory: []
      });
      showToast('对话已清空', 'success');
    } catch (error) {
      console.error('清空对话失败:', error);
      showToast('清空对话失败', 'error');
    }
  };

  const handleAddNote = (note: Note) => {
    onUpdateNotebook({
      ...notebook,
      notes: [...notebook.notes, note]
    });
  };

  return (
    <div className="flex flex-col h-screen bg-[#fbfcfd] overflow-hidden">
      <header className="h-14 sm:h-16 border-b bg-white flex items-center px-3 sm:px-6 justify-between shrink-0 z-20">
        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={onBack}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
            title="返回首页"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>

          <div className="flex items-center bg-[#f0f4f9] rounded-lg sm:rounded-xl px-2 sm:px-4 py-1.5 sm:py-2 gap-1 group transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 border border-transparent focus-within:border-blue-200">
            <input 
              type="text"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={handleTitleKeyDown}
              disabled={isUpdatingTitle}
              className="bg-transparent border-none outline-none text-[13px] sm:text-[15px] font-bold text-gray-700 w-[140px] sm:w-[200px] md:w-[280px] focus:ring-0 placeholder-gray-400 px-1 disabled:opacity-50"
              placeholder="输入笔记本标题..."
            />
            {isUpdatingTitle && (
              <svg className="w-3 h-3 sm:w-4 sm:h-4 animate-spin text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          <button className="hidden sm:flex p-2 hover:bg-gray-100 rounded-full text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
          </button>
          <div className="hidden sm:flex w-8 h-8 bg-black rounded-full items-center justify-center text-white text-[10px] font-bold">
            YI
          </div>
          
          <div className="flex lg:hidden items-center gap-1">
            <button 
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${isMobileSidebarOpen ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-500'}`}
              title="资料"
            >
              <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button 
              onClick={() => setIsMobileStudioOpen(!isMobileStudioOpen)}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${isMobileStudioOpen ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-500'}`}
              title="洞察"
            >
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </header>

      <div ref={containerRef} className="flex flex-1 overflow-hidden relative">
        {successMessage && (
          <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 ${isSuccessExiting ? 'animate-out fade-out slide-out-to-top-2 duration-300' : 'animate-in fade-in slide-in-from-top-2 duration-300'}`}>
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold shadow-lg flex items-center gap-2 sm:gap-3">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" onClick={() => setShowDeleteConfirm(false)} />
            <div className="bg-white rounded-2xl sm:rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-5 sm:p-6 w-full max-w-[260px] sm:max-w-[280px] relative z-10 animate-in zoom-in-95 fade-in duration-200 flex flex-col items-center text-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-50 text-[#ef4444] rounded-full flex items-center justify-center mb-4 sm:mb-5">
                <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h4 className="text-[15px] sm:text-[17px] font-bold text-[#1f1f1f] mb-2 sm:mb-3">确定要清空对话吗？</h4>
              <p className="text-[12px] sm:text-[13px] text-gray-500 leading-relaxed mb-6 sm:mb-8 font-medium px-1">
                所有对话记录将被永久移除。
              </p>
              <div className="flex flex-col gap-2 sm:gap-2.5 w-full">
                <button onClick={confirmClearConversation} className="w-full py-3 sm:py-3.5 bg-[#ef4444] text-white rounded-xl sm:rounded-[20px] font-bold text-[13px] sm:text-[14px] hover:bg-red-600 transition-all active:scale-[0.98]">确认删除</button>
                <button onClick={() => setShowDeleteConfirm(false)} className="w-full py-3 sm:py-3.5 bg-[#f8f9fa] text-gray-500 rounded-xl sm:rounded-[20px] font-bold text-[13px] sm:text-[14px] hover:bg-gray-100 transition-all active:scale-[0.98]">取消</button>
              </div>
            </div>
          </div>
        )}

        {isMobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-[150] flex">
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsMobileSidebarOpen(false)} />
            <div className="relative z-10 w-[280px] sm:w-[320px] max-w-[80vw] h-full bg-white shadow-2xl animate-in slide-in-from-left duration-300">
              <Sidebar 
                sources={notebook.sources} 
                selectedSourceIds={selectedSourceIds}
                onToggleSource={handleToggleSourceSelection}
                isOpen={true}
                onAddSource={() => { setShowSourceModal(true); setIsMobileSidebarOpen(false); }} 
                onRemoveSource={async (id) => {
                  try {
                    await notebookApi.deleteRepository(id);
                    onUpdateNotebook({
                      ...notebook, 
                      sources: notebook.sources.filter(s => s.id !== id),
                      sourcesCount: Math.max(0, (notebook.sourcesCount || 0) - 1)
                    });
                    setSelectedSourceIds(prev => prev.filter(sid => sid !== id));
                    if (viewSource?.id === id) {
                      setIsViewSourceExiting(true);
                      setTimeout(() => {
                        setViewSource(null);
                        setIsViewSourceExiting(false);
                      }, 300);
                    }
                    setSuccessMessage('来源已删除');
                  } catch (error) {
                    console.error('删除资料失败:', error);
                  }
                }}
                onGoHome={onBack}
                onToggleCollapse={() => {}}
                onViewSource={(source) => { setViewSource(source); setIsMobileSidebarOpen(false); }}
              />
            </div>
          </div>
        )}

        {isMobileStudioOpen && (
          <div className="lg:hidden fixed inset-0 z-[150] flex justify-end">
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsMobileStudioOpen(false)} />
            <div className="relative z-10 w-[320px] sm:w-[380px] max-w-[85vw] h-full bg-white shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-gray-900">洞察中心</h3>
                <button onClick={() => setIsMobileStudioOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <StudioArea 
                notes={notebook.notes} 
                isOpen={true}
                isEnabled={selectedSourceIds.length > 0}
                hasFailedSource={notebook.sources.some(s => s.parseStatus === 'failure')}
                onAddNote={handleAddNote}
                onUpdateNotes={(notes) => onUpdateNotebook({...notebook, notes})}
                onToggleCollapse={() => {}}
                notebookId={notebook.id}
                sources={notebook.sources}
                refreshKey={studioRefreshKey}
                missionConfig={notebook.missionConfig}
                onUpdateMissionConfig={(config) => onUpdateNotebook({...notebook, missionConfig: config})}
              />
            </div>
          </div>
        )}

        <div 
          className={`hidden lg:block shrink-0 ${isDraggingSidebar ? '' : 'transition-all duration-300 ease-in-out'}`}
          style={{ width: isSidebarOpen ? sidebarWidth : 72 }}
        >
          <Sidebar 
            sources={notebook.sources} 
            selectedSourceIds={selectedSourceIds}
            onToggleSource={handleToggleSourceSelection}
            isOpen={isSidebarOpen}
            onAddSource={() => setShowSourceModal(true)} 
            onRemoveSource={async (id) => {
              try {
                await notebookApi.deleteRepository(id);
                onUpdateNotebook({
                  ...notebook, 
                  sources: notebook.sources.filter(s => s.id !== id),
                  sourcesCount: Math.max(0, (notebook.sourcesCount || 0) - 1)
                });
                setSelectedSourceIds(prev => prev.filter(sid => sid !== id));
                if (viewSource?.id === id) {
                  setIsViewSourceExiting(true);
                  setTimeout(() => {
                    setViewSource(null);
                    setIsViewSourceExiting(false);
                  }, 300);
                }
                setSuccessMessage('来源已删除');
              } catch (error) {
                console.error('删除资料失败:', error);
              }
            }}
            onGoHome={onBack}
            onToggleCollapse={() => setIsSidebarOpen(!isSidebarOpen)}
            onViewSource={(source) => setViewSource(source)}
          />
        </div>

        {isSidebarOpen && (
          <div
            onMouseDown={handleSidebarDragStart}
            className="hidden lg:block w-1 shrink-0 bg-gray-100 hover:bg-blue-400 cursor-col-resize transition-colors"
          />
        )}

        <div className="flex-1 flex flex-col bg-white overflow-hidden relative min-w-0">
          {!viewSource && (
            <div className="p-3 sm:p-5 flex items-center shrink-0 border-b border-gray-50 h-14 sm:h-16 bg-white">
              <div className="flex items-center gap-2 overflow-hidden">
                 <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                 </svg>
                 <h2 className="text-[14px] sm:text-[16px] font-black text-gray-800 truncate">对话</h2>
              </div>
            </div>
          )}
          <ChatArea 
            messages={notebook.chatHistory} 
            onSend={handleSendMessage} 
            onOpenSourceModal={() => setShowSourceModal(true)}
            sourcesCount={notebook.sources.length}
            viewSource={viewSource}
            onCloseViewSource={() => {
              setIsViewSourceExiting(true);
              setTimeout(() => {
                setViewSource(null);
                setIsViewSourceExiting(false);
              }, 300);
            }}
            onClearConversation={handleClearConversation}
            streamingContent={streamingContent}
            streamingMessageId={streamingMessageId}
            isViewSourceExiting={isViewSourceExiting}
            suggestedQuestions={suggestedQuestions}
            onQuestionClick={() => setSuggestedQuestions([])}
            onLikeMessage={handleLikeMessage}
            summaryStatus={summaryStatus}
            onAddToNote={handleAddToNote}
            onCopySuccess={() => showToast('已复制到剪贴板', 'success')}
            isStreaming={!!streamingMessageId}
          />
        </div>

        {isStudioOpen && (
          <div
            onMouseDown={handleStudioDragStart}
            className="hidden lg:block w-1 shrink-0 bg-gray-100 hover:bg-blue-400 cursor-col-resize transition-colors"
          />
        )}

        <div 
          className={`hidden lg:block shrink-0 ${isDraggingStudio ? '' : 'transition-all duration-300 ease-in-out'}`}
          style={{ width: isStudioOpen ? studioWidth : 72 }}
        >
          <StudioArea 
            notes={notebook.notes} 
            isOpen={isStudioOpen}
            isEnabled={selectedSourceIds.length > 0}
            hasFailedSource={notebook.sources.some(s => s.parseStatus === 'failure')}
            onAddNote={handleAddNote}
            onUpdateNotes={(notes) => onUpdateNotebook({...notebook, notes})}
            onToggleCollapse={() => setIsStudioOpen(!isStudioOpen)}
            notebookId={notebook.id}
            sources={notebook.sources}
            refreshKey={studioRefreshKey}
            missionConfig={notebook.missionConfig}
            onUpdateMissionConfig={(config) => onUpdateNotebook({...notebook, missionConfig: config})}
          />
        </div>
      </div>

      {showSourceModal && (
        <SourceModal
          notebookId={notebook.id}
          onClose={() => setShowSourceModal(false)}
          onAdd={handleAddSource}
        />
      )}
    </div>
  );
};

export default NotebookDetail;
