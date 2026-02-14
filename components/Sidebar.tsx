
import React, { useState } from 'react';
import { Source } from '../types';
import { useToast } from './Toast';

interface SidebarProps {
  sources: Source[];
  selectedSourceIds: string[];
  onToggleSource: (id: string) => void;
  isOpen: boolean;
  onAddSource: () => void;
  onRemoveSource: (id: string) => void;
  onGoHome: () => void;
  onToggleCollapse: () => void;
  onViewSource?: (source: Source) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sources, selectedSourceIds, onToggleSource, isOpen, onAddSource, onRemoveSource, onGoHome, onToggleCollapse, onViewSource }) => {
  const { showToast } = useToast();
  const [sourceToDelete, setSourceToDelete] = useState<Source | null>(null);

  const handleViewSource = (e: React.MouseEvent, source: Source) => {
    e.stopPropagation();
    if (!selectedSourceIds.includes(source.id)) {
      onToggleSource(source.id);
    }
    if (onViewSource) {
      onViewSource(source);
    }
  };

  const handleRemoveSource = (e: React.MouseEvent, source: Source) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedSourceIds.includes(source.id)) {
      onToggleSource(source.id);
    }
    setSourceToDelete(source);
  };

  const confirmDelete = () => {
    if (sourceToDelete) {
      onRemoveSource(sourceToDelete.id);
      setSourceToDelete(null);
      showToast('删除成功', 'success');
    }
  };

  const renderSourceIcon = (source: Source, isSelected: boolean) => {
    const baseClasses = `shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
      isSelected ? 'ring-2 ring-offset-1 ring-blue-400' : ''
    }`;
    
    if (source.type === 'pdf') {
      return (
        <div className={`${baseClasses} bg-red-50 text-red-500 shadow-sm`}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M7 2h10l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h10V9h-5V4H7z"/></svg>
        </div>
      );
    } else if (source.type === 'doc') {
      return (
        <div className={`${baseClasses} bg-blue-50 text-blue-500 shadow-sm`}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0,4,4V20A2,2 0 0,0,6,22H18A2,2 0 0,0,20,20V8L14,2M13,9V3.5L18.5,9H13Z"/></svg>
        </div>
      );
    } else if (source.type === 'audio') {
      return (
        <div className={`${baseClasses} bg-purple-50 text-purple-500 shadow-sm`}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
        </div>
      );
    } else if (source.type === 'website') {
      return (
        <div className={`${baseClasses} bg-orange-50 text-orange-500 shadow-sm`}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
        </div>
      );
    } else if (source.type === 'image') {
      return (
        <div className={`${baseClasses} bg-pink-50 text-pink-500 shadow-sm`}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
        </div>
      );
    } else {
      return (
        <div className={`${baseClasses} bg-gray-50 text-gray-500 shadow-sm`}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        </div>
      );
    }
  };

  if (!isOpen) {
    return (
      <aside className="w-full h-full flex flex-col items-center bg-white py-4 gap-6 relative">
        <button 
          onClick={onToggleCollapse}
          className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors"
          title="展开工作区"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 5l7 7-7 7" />
          </svg>
        </button>
        
        <button 
          onClick={() => {
            onToggleCollapse();
            onAddSource();
          }}
          className="w-12 h-12 bg-[#131b2c] text-white rounded-[18px] flex items-center justify-center shadow-lg hover:bg-gray-800 transition-all active:scale-95"
          title="添加来源"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
          </svg>
        </button>

        <div className="w-full flex-1 overflow-y-auto px-2 flex flex-col items-center gap-4 pt-4 custom-scrollbar">
          {sources.map(source => {
            const isParsing = source.parseStatus === 'pending' || source.parseStatus === 'processing';
            const isParseFailed = source.parseStatus === 'failure';
            const isAnalyzing = source.analysisStatus === 'pending' || source.analysisStatus === 'processing';
            const isDisabled = isParsing || isParseFailed;
            return (
              <button
                key={source.id}
                onClick={() => !isDisabled && onToggleSource(source.id)}
                title={source.title}
                className="transition-transform active:scale-90"
              >
                {isParsing ? (
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center animate-pulse">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </div>
                ) : isParseFailed ? (
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                ) : isAnalyzing ? (
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                ) : (
                  renderSourceIcon(source, selectedSourceIds.includes(source.id))
                )}
              </button>
            );
          })}
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-full h-full flex flex-col bg-white shrink-0 overflow-hidden relative">
      {sourceToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/10 backdrop-blur-[2px] transition-opacity duration-300" 
            onClick={() => setSourceToDelete(null)}
          />
          
          <div className="bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-6 w-full max-w-[280px] relative z-10 animate-in zoom-in-95 fade-in duration-200 flex flex-col items-center text-center">
            {/* Trash Icon Circle */}
            <div className="w-14 h-14 bg-red-50 text-[#ef4444] rounded-full flex items-center justify-center mb-5">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>

            <h4 className="text-[17px] font-bold text-[#1f1f1f] mb-3">确定要删除该来源吗？</h4>
            <p className="text-[13px] text-gray-500 leading-relaxed mb-8 font-medium px-1">
              "{sourceToDelete.title}" 将被永久移除。基于此内容的所有分析结果可能会受影响。
            </p>
            
            <div className="flex flex-col gap-2.5 w-full">
              <button 
                onClick={confirmDelete}
                className="w-full py-3.5 bg-[#ef4444] text-white rounded-[20px] font-bold text-[14px] hover:bg-red-600 transition-all active:scale-[0.98]"
              >
                确认删除
              </button>
              <button 
                onClick={() => setSourceToDelete(null)}
                className="w-full py-3.5 bg-[#f8f9fa] text-gray-500 rounded-[20px] font-bold text-[14px] hover:bg-gray-100 transition-all active:scale-[0.98]"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 flex items-center justify-between shrink-0 border-b border-gray-50 h-[64px]">
        <div className="flex items-center gap-2 overflow-hidden">
           <span className="text-[17px] font-black text-gray-800 truncate tracking-tight">研究工作区</span>
        </div>
        <button 
          onClick={onToggleCollapse}
          className="p-1 hover:bg-gray-100 rounded-md text-gray-400 shrink-0"
          title="收起工作区"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 19l-7-7 7-7" /></svg>
        </button>
      </div>

      <div className="p-4 space-y-4 shrink-0">
        <button 
          onClick={onAddSource}
          className="w-full py-3.5 bg-[#131b2c] text-white rounded-[14px] flex items-center justify-center gap-2 hover:bg-gray-800 transition-all font-bold text-[15px] shadow-md active:scale-[0.98]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
          添加来源
        </button>
      </div>

      <div className="px-4 py-3 shrink-0">
         <span className="text-[13px] font-black text-gray-400 uppercase tracking-widest">资料库</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-1.5 custom-scrollbar">
        {sources.length === 0 ? (
          <div className="mt-8 text-center px-4">
            <p className="text-[13px] text-gray-400 font-medium">暂无来源，点击上方按钮添加。</p>
          </div>
        ) : (
          sources.map(source => {
            const isSelected = selectedSourceIds.includes(source.id);
            const isParsing = source.parseStatus === 'pending' || source.parseStatus === 'processing';
            const isParseFailed = source.parseStatus === 'failure';
            const isAnalyzing = source.analysisStatus === 'pending' || source.analysisStatus === 'processing';
            const isAnalysisFailed = source.analysisStatus === 'failure';
            const isAnalysisSuccess = source.analysisStatus === 'success';
            const isDisabled = isParsing || isParseFailed;
            
            const getBorderColor = () => {
              if (!isSelected) return 'border-gray-100';
              if (isParsing) return 'border-blue-300 bg-blue-50/50';
              if (isParseFailed) return 'border-red-300 bg-red-50/50';
              if (isAnalyzing) return 'border-purple-300 bg-purple-50/50';
              if (isAnalysisSuccess) return 'border-green-300 bg-green-50/50';
              if (isAnalysisFailed) return 'border-red-300 bg-red-50/50';
              return 'border-blue-100 bg-blue-50/20 shadow-sm';
            };
            
            return (
              <div 
                key={source.id} 
                onClick={() => !isDisabled && onToggleSource(source.id)}
                className={`group flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer ${getBorderColor()}`}
              >
                {isParsing ? (
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </div>
                ) : isParseFailed ? (
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                ) : isAnalyzing ? (
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                ) : isAnalysisSuccess ? (
                  <div className="w-8 h-8 rounded-lg bg-green-50 text-green-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                ) : (
                  renderSourceIcon(source, isSelected)
                )}
                <div className="flex-1 min-w-0">
                  <p className={`text-[14px] font-semibold truncate ${isParsing ? 'text-blue-500' : isParseFailed ? 'text-red-500' : isAnalyzing ? 'text-purple-500' : isAnalysisSuccess ? 'text-green-600' : isSelected ? 'text-blue-600' : 'text-gray-700'}`}>
                    {source.title}
                  </p>
                  {isParsing && (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <svg className="w-3 h-3 text-blue-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <p className="text-[11px] text-blue-400">解析中...</p>
                    </div>
                  )}
                  {isParseFailed && (
                    <p className="text-[11px] text-red-400 mt-0.5">解析失败</p>
                  )}
                  {!isParsing && !isParseFailed && isAnalyzing && (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <svg className="w-3 h-3 text-purple-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <p className="text-[11px] text-purple-400">AI分析中...</p>
                    </div>
                  )}
                  {!isParsing && !isParseFailed && isAnalysisFailed && (
                    <p className="text-[11px] text-red-400 mt-0.5">分析失败</p>
                  )}
                  {!isParsing && !isParseFailed && isAnalysisSuccess && (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                      <p className="text-[11px] text-green-500">AI分析完成</p>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!isParsing && !isParseFailed && (
                    <button 
                      onClick={(e) => handleViewSource(e, source)}
                      className="p-1.5 hover:bg-blue-50 rounded-lg transition-all"
                      title="查看原文"
                    >
                      <svg className="w-4 h-4 text-gray-400 hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  )}
                  <button 
                    onClick={(e) => handleRemoveSource(e, source)}
                    className={`p-1.5 hover:bg-red-50 rounded-lg transition-all ${isParsing ? 'invisible' : ''}`}
                    title="移除资料"
                  >
                    <svg className="w-4 h-4 text-gray-400 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
