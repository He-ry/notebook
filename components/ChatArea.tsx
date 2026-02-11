
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatAreaProps {
  messages: Message[];
  onSend: (text: string) => void;
  onOpenSourceModal: () => void;
  sourcesCount: number;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, onSend, onOpenSourceModal, sourcesCount }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sourcesCount === 0) return;
    onSend(input);
    setInput('');
  };

  const renderEmptyState = () => {
    if (sourcesCount === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in duration-500">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M16 8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <h3 className="text-[28px] font-medium text-gray-800 mb-8">添加来源即可开始使用</h3>
          <button 
            onClick={onOpenSourceModal}
            className="px-8 py-2.5 border border-gray-200 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-95"
          >
            上传来源
          </button>
        </div>
      );
    }

    if (messages.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-20">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-8 border border-gray-100 shadow-sm relative">
             <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v.01M12 20v.01M4 12v.01M20 12v.01M7.75 7.75v.01M16.25 7.75v.01M7.75 16.25v.01M16.25 16.25v.01" />
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8l.707 3.293L16 12l-3.293.707L12 16l-.707-3.293L8 12l3.293-.707L12 8z" />
             </svg>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-4">开启对话</h3>
          <p className="text-gray-500 text-[16px] max-w-lg mx-auto leading-relaxed">
            这是您的专属研究对话空间。请点击左侧资料库选择来源，我可以基于这些内容为您进行深度总结、解答疑惑。
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[#fbfcfd]">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 md:px-12 py-10 space-y-8 custom-scrollbar pb-32 scroll-smooth">
        {(sourcesCount === 0 || messages.length === 0) ? (
          renderEmptyState()
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-[#f0f4f9] rounded-[24px] px-6 py-4 shadow-sm' : 'py-2'}`}>
                <div className="flex items-start">
                  <div className="flex-1">
                    <div className={`text-[17px] leading-relaxed font-medium whitespace-pre-wrap ${msg.role === 'user' ? 'text-gray-800' : 'text-gray-900'}`}>
                      {msg.text}
                      {msg.role === 'assistant' && msg.text === '' && (
                        <span className="inline-block w-1 h-5 bg-blue-500 animate-pulse align-middle ml-1" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-3xl px-6 pointer-events-none">
        <form onSubmit={handleSubmit} className="pointer-events-auto">
          <div className="relative flex items-center group">
            <button 
              type="button" 
              onClick={onOpenSourceModal}
              className="absolute left-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            </button>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={sourcesCount === 0 ? "请先添加来源以开始对话" : "在对话中提问..."}
              disabled={sourcesCount === 0}
              className="w-full pl-14 pr-14 py-5 bg-white border border-gray-100 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus:ring-2 focus:ring-blue-100 focus:border-blue-400 focus:outline-none transition-all text-sm font-medium disabled:bg-gray-50 disabled:cursor-not-allowed"
            />
            <button 
              type="submit"
              className="absolute right-4 p-2.5 bg-gray-100 text-gray-400 rounded-full hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50"
              disabled={!input.trim() || sourcesCount === 0}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatArea;
