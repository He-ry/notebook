
import React, { useState } from 'react';
import { Notebook, Source, Note, Message } from '../types';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import StudioArea from './StudioArea';
import SourceModal from './SourceModal';

interface NotebookDetailProps {
  notebook: Notebook;
  onBack: () => void;
  onUpdateNotebook: (nb: Notebook) => void;
}

const NotebookDetail: React.FC<NotebookDetailProps> = ({ notebook, onBack, onUpdateNotebook }) => {
  const [showSourceModal, setShowSourceModal] = useState(notebook.sources.length === 0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isStudioOpen, setIsStudioOpen] = useState(true);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([]);

  const handleAddSource = (source: Source) => {
    onUpdateNotebook({
      ...notebook,
      sources: [...notebook.sources, source]
    });
    setShowSourceModal(false);
  };

  const handleToggleSourceSelection = (id: string) => {
    setSelectedSourceIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleSendMessage = (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    const assistantId = (Date.now() + 1).toString();
    const initialAssistantMsg: Message = { 
      id: assistantId, 
      role: 'assistant', 
      text: '', // 初始为空，显示光标
    };
    
    // 立即更新状态，显示用户消息和空白的助手回复框
    const updatedHistoryWithEmpty = [...notebook.chatHistory, userMsg, initialAssistantMsg];
    onUpdateNotebook({
      ...notebook,
      chatHistory: updatedHistoryWithEmpty
    });

    // 模拟回复内容
    const fullResponse = selectedSourceIds.length > 0 
      ? `根据您选择的 ${selectedSourceIds.length} 个来源，我为您总结如下：\n\n通过对这些资料的分析，我发现核心论点集中在系统的高效能与跨平台兼容性上。这些文档提到了几个关键指标：首先是处理速度提升了 40%，其次是内存占用减少了约 15%。\n\n您想进一步了解其中的哪个部分？`
      : "您目前虽然有添加来源，但没有在左侧勾选任何研究来源。请在左侧勾选您想要分析的文档，这样我才能基于具体内容为您提供更精准的回答。";
    
    let currentText = "";
    let charIndex = 0;
    
    // 启动流式模拟
    const typingInterval = setInterval(() => {
      if (charIndex < fullResponse.length) {
        currentText += fullResponse[charIndex];
        charIndex++;
        
        // 局部更新消息历史中的特定消息文本
        onUpdateNotebook({
          ...notebook,
          chatHistory: updatedHistoryWithEmpty.map(m => 
            m.id === assistantId ? { ...m, text: currentText } : m
          )
        });
      } else {
        clearInterval(typingInterval);
      }
    }, 20); // 每20ms输出一个字
  };

  const handleAddNote = (note: Note) => {
    onUpdateNotebook({
      ...notebook,
      notes: [...notebook.notes, note]
    });
  };

  return (
    <div className="flex flex-col h-screen bg-[#fbfcfd] overflow-hidden">
      {/* Top Header */}
      <header className="h-[64px] border-b bg-white flex items-center px-6 justify-between shrink-0 z-20">
        <div className="flex items-center gap-4">
          {/* Back Button */}
          <button 
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
            title="返回首页"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>

          <div className="flex items-center bg-[#f0f4f9] rounded-xl px-4 py-2 gap-1 group transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 border border-transparent focus-within:border-blue-200">
            <input 
              type="text"
              value={notebook.title}
              onChange={(e) => onUpdateNotebook({...notebook, title: e.target.value})}
              className="bg-transparent border-none outline-none text-[15px] font-bold text-gray-700 w-[280px] focus:ring-0 placeholder-gray-400 px-1"
              placeholder="输入笔记本标题..."
            />
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
          </button>
          <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white text-[10px] font-bold">
            YI
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar Panel */}
        <div className={`transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-[280px]' : 'w-[72px]'}`}>
          <Sidebar 
            sources={notebook.sources} 
            selectedSourceIds={selectedSourceIds}
            onToggleSource={handleToggleSourceSelection}
            isOpen={isSidebarOpen}
            onAddSource={() => setShowSourceModal(true)} 
            onRemoveSource={(id) => {
              onUpdateNotebook({...notebook, sources: notebook.sources.filter(s => s.id !== id)});
              setSelectedSourceIds(prev => prev.filter(sid => sid !== id));
            }}
            onGoHome={onBack}
            onToggleCollapse={() => setIsSidebarOpen(!isSidebarOpen)}
          />
        </div>

        {/* Center Dialogue Column (对话) */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden relative border-x border-gray-50">
          <div className="p-5 flex items-center shrink-0 border-b border-gray-50 h-[64px] bg-white">
            <div className="flex items-center gap-2 overflow-hidden">
               <svg className="w-5 h-5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
               </svg>
               <h2 className="text-[16px] font-black text-gray-800 truncate">对话</h2>
            </div>
          </div>
          <ChatArea 
            messages={notebook.chatHistory} 
            onSend={handleSendMessage} 
            onOpenSourceModal={() => setShowSourceModal(true)}
            sourcesCount={notebook.sources.length} 
          />
        </div>

        {/* Studio Panel */}
        <div className={`transition-all duration-300 ease-in-out ${isStudioOpen ? 'w-[380px]' : 'w-[72px]'}`}>
          <StudioArea 
            notes={notebook.notes} 
            isOpen={isStudioOpen}
            isEnabled={selectedSourceIds.length > 0}
            onAddNote={handleAddNote}
            onUpdateNotes={(notes) => onUpdateNotebook({...notebook, notes})}
            onToggleCollapse={() => setIsStudioOpen(!isStudioOpen)}
          />
        </div>
      </div>

      {showSourceModal && (
        <SourceModal 
          onClose={() => setShowSourceModal(false)} 
          onAdd={handleAddSource} 
        />
      )}
    </div>
  );
};

export default NotebookDetail;
