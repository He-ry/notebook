
import React, { useState } from 'react';
import { Source } from '../types';

interface SidebarProps {
  sources: Source[];
  selectedSourceIds: string[];
  onToggleSource: (id: string) => void;
  isOpen: boolean;
  onAddSource: () => void;
  onRemoveSource: (id: string) => void;
  onGoHome: () => void;
  onToggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sources, selectedSourceIds, onToggleSource, isOpen, onAddSource, onRemoveSource, onGoHome, onToggleCollapse }) => {
  const [sourceToDelete, setSourceToDelete] = useState<Source | null>(null);

  const handleRemoveSource = (e: React.MouseEvent, source: Source) => {
    e.preventDefault();
    e.stopPropagation();
    setSourceToDelete(source);
  };

  const confirmDelete = () => {
    if (sourceToDelete) {
      onRemoveSource(sourceToDelete.id);
      setSourceToDelete(null);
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
    } else if (source.type === 'link') {
       return (
        <div className={`${baseClasses} bg-emerald-50 text-emerald-600 shadow-sm`}>
           <span className="text-xs italic font-serif font-black">C</span>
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
      <aside className="w-[72px] h-full flex flex-col items-center bg-white border-r border-gray-100 py-4 gap-6 relative">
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
          {sources.map(source => (
            <button
              key={source.id}
              onClick={() => onToggleSource(source.id)}
              title={source.title}
              className="transition-transform active:scale-90"
            >
              {renderSourceIcon(source, selectedSourceIds.includes(source.id))}
            </button>
          ))}
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-[280px] h-full flex flex-col bg-white shrink-0 border-r border-gray-100 overflow-hidden relative">
      {/* Custom Confirmation Modal for Deletion - Smaller and Centered */}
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
            return (
              <div 
                key={source.id} 
                onClick={() => onToggleSource(source.id)}
                className={`group flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected 
                    ? 'border-blue-100 bg-blue-50/20 shadow-sm' 
                    : 'border-transparent hover:border-gray-100 hover:bg-gray-50'
                }`}
              >
                {renderSourceIcon(source, false)}
                <p className={`text-[14px] font-semibold truncate flex-1 ${isSelected ? 'text-blue-600' : 'text-gray-700'}`}>
                  {source.title}
                </p>
                
                <button 
                  onClick={(e) => handleRemoveSource(e, source)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-all"
                  title="移除资料"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
