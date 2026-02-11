
import React, { useState, useRef } from 'react';
import { Source } from '../types';

interface SourceModalProps {
  onClose: () => void;
  onAdd: (source: Source) => void;
}

type ModalMode = 'grid' | 'paste';

const SourceModal: React.FC<SourceModalProps> = ({ onClose, onAdd }) => {
  const [search, setSearch] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [mode, setMode] = useState<ModalMode>('grid');
  const [pastedText, setPastedText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const simulateUpload = (fileName: string, type: 'pdf' | 'doc' | 'link' | 'text') => {
    setIsUploading(true);
    setIsSuccess(false);
    
    // Simulate processing time
    setTimeout(() => {
      setIsUploading(false);
      setIsSuccess(true);
      
      // Delay to allow user to see the success state
      setTimeout(() => {
        onAdd({
          id: Math.random().toString(36).substr(2, 9),
          title: fileName,
          type: type,
          content: `针对 "${fileName}" 的深度解析已完成。Gemini 已自动为您生成了摘要。`,
          date: new Date().toLocaleDateString('zh-CN')
        });
        setIsSuccess(false);
      }, 1000);
    }, 1500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type: 'pdf' | 'doc' = file.name.endsWith('.pdf') ? 'pdf' : 'doc';
      simulateUpload(file.name, type);
    }
    // Reset file input value to allow selecting same file again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePasteSubmit = () => {
    if (!pastedText.trim()) return;
    const title = pastedText.trim().split('\n')[0].slice(0, 24) + (pastedText.length > 24 ? '...' : '');
    simulateUpload(title || '粘贴的文本资料', 'text');
    setMode('grid');
    setPastedText('');
  };

  const handleBoxClick = () => {
    if (!isUploading && !isSuccess) fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop: Glass effect with blur */}
      <div 
        className="absolute inset-0 bg-black/10 backdrop-blur-md transition-opacity duration-700" 
        onClick={onClose}
      />
      
      <div className="w-full max-w-[720px] relative z-10 animate-in fade-in zoom-in duration-500">
        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange}
          accept=".pdf,.doc,.docx,.txt"
        />

        {/* Modal Main Content: Semi-transparent with high-quality glass blur */}
        <div className="bg-white/70 backdrop-blur-2xl rounded-[40px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] p-8 md:p-12 border border-white/50 overflow-hidden relative min-h-[520px] flex flex-col">
          
          {/* Processing Overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-white/40 z-50 flex flex-col items-center justify-center backdrop-blur-md animate-in fade-in duration-300">
              <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-5"></div>
              <p className="text-[15px] font-bold text-gray-700">正在为您上传并处理资料...</p>
              <p className="text-[11px] text-gray-400 mt-2 font-medium">Gemini 正在提取核心观点与上下文</p>
            </div>
          )}

          {/* Success Overlay */}
          {isSuccess && (
            <div className="absolute inset-0 bg-white/40 z-50 flex flex-col items-center justify-center backdrop-blur-md animate-in fade-in duration-300">
              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white mb-5 shadow-xl shadow-emerald-200 animate-in zoom-in-50 duration-500">
                <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-[17px] font-black text-emerald-600">上传成功！已存入资料库</p>
            </div>
          )}

          {mode === 'grid' ? (
            <>
              {/* Header */}
              <div className="text-center mb-10 shrink-0">
                <h2 className="text-[22px] font-bold text-gray-900 tracking-tight leading-tight">
                  根据以下内容生成音频概览和视频概览
                </h2>
                <div className="text-[36px] font-black mt-1.5 text-[#4285f4] tracking-tight">
                  您的文档
                </div>
              </div>

              <div className="space-y-8 flex-1">
                {/* Custom Search/Upload Bar */}
                <div className="relative bg-white/80 border border-blue-100 rounded-[30px] p-2.5 flex items-center transition-all focus-within:shadow-[0_4px_24px_rgba(66,133,244,0.1)] focus-within:border-[#4285f4] group h-[96px]">
                  <div className="flex flex-col flex-1 px-5">
                    <div className="flex items-center gap-3 mb-2">
                      <svg className="w-4 h-4 text-gray-400 group-focus-within:text-[#4285f4] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input 
                        type="text" 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="在网络中搜索新来源"
                        className="flex-1 bg-transparent border-none outline-none text-[16px] text-gray-800 placeholder-gray-300 font-bold"
                      />
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button className="flex items-center gap-1.5 px-3.5 py-1.5 border border-gray-100 rounded-full hover:bg-white transition-all font-bold text-gray-500 text-[11px] bg-white/50">
                        <svg className="w-3.5 h-3.5 text-[#4285f4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                        </svg>
                        Web
                        <svg className="w-2.5 h-2.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                      </button>
                      <button className="flex items-center gap-1.5 px-3.5 py-1.5 border border-gray-100 rounded-full hover:bg-white transition-all font-bold text-gray-500 text-[11px] bg-white/50">
                        <svg className="w-3.5 h-3.5 text-[#4285f4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Fast Research
                        <svg className="w-2.5 h-2.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                      </button>
                    </div>
                  </div>
                  <button className="w-12 h-12 mr-2 bg-[#4285f4] rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-all shadow-lg active:scale-95 shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>

                {/* Dotted Upload Box */}
                <button 
                  onClick={handleBoxClick}
                  className="w-full border-2 border-dashed border-blue-200 rounded-[36px] py-12 flex flex-col items-center justify-center bg-white/40 hover:bg-white/80 transition-all group outline-none"
                >
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-[0_6px_30px_rgba(0,0,0,0.06)] mb-5 transition-transform group-hover:scale-110">
                    <svg className="w-8 h-8 text-[#4285f4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-[19px] font-bold text-gray-800 mb-1">点击此处选择来源</p>
                    <p className="text-[14px] text-gray-400 font-bold">
                      PDF、图片、文档、音频，<span className="text-[#4285f4] underline underline-offset-4 decoration-2">等等</span>
                    </p>
                  </div>
                </button>

                {/* Bottom Source Options */}
                <div className="grid grid-cols-4 gap-4">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center gap-3.5 p-6 border border-white/50 rounded-[30px] hover:shadow-xl hover:-translate-y-1 transition-all bg-white/50 hover:bg-white group"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#e8f0fe] flex items-center justify-center text-[#4285f4] group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 14.89V17a2 2 0 002 2h12a2 2 0 002-2v-2.11M7 9l5-5 5 5M12 4v12" />
                      </svg>
                    </div>
                    <span className="text-[13px] font-black text-gray-900">上传文件</span>
                  </button>

                  <button 
                    onClick={() => simulateUpload('网址来源', 'link')}
                    className="flex flex-col items-center gap-3.5 p-6 border border-white/50 rounded-[30px] hover:shadow-xl hover:-translate-y-1 transition-all bg-white/50 hover:bg-white group"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#fce8e6] flex items-center justify-center text-[#d93025] group-hover:scale-110 transition-transform">
                       <span className="text-2xl italic font-serif font-black">C</span>
                    </div>
                    <span className="text-[13px] font-black text-gray-900">网站</span>
                  </button>

                  <button 
                    onClick={() => simulateUpload('Google Drive 文档', 'doc')}
                    className="flex flex-col items-center gap-3.5 p-6 border border-white/50 rounded-[30px] hover:shadow-xl hover:-translate-y-1 transition-all bg-white/50 hover:bg-white group"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#e6f4ea] flex items-center justify-center text-[#1e8e3e] group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15.43,11H21.43L14.43,23H8.43L15.43,11M3,21L10,9H16L9,21H3M12,3L19,15H13L6,3H12Z" />
                      </svg>
                    </div>
                    <span className="text-[13px] font-black text-gray-900">云端硬盘</span>
                  </button>

                  <button 
                    onClick={() => setMode('paste')}
                    className="flex flex-col items-center gap-3.5 p-6 border border-white/50 rounded-[30px] hover:shadow-xl hover:-translate-y-1 transition-all bg-white/50 hover:bg-white group"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#fef7e0] flex items-center justify-center text-[#f9ab00] group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    </div>
                    <span className="text-[13px] font-black text-gray-900">复制文字</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col animate-in slide-in-from-right-6 duration-400">
              <div className="flex items-center gap-4 mb-8">
                <button 
                  onClick={() => setMode('grid')}
                  className="p-2.5 hover:bg-white/50 rounded-full transition-colors text-gray-500"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <h3 className="text-xl font-bold text-gray-800 tracking-tight">粘贴文字资料</h3>
              </div>
              
              <textarea 
                className="flex-1 w-full bg-white/40 border-none rounded-[32px] p-8 text-sm font-medium outline-none focus:ring-4 focus:ring-blue-100/50 resize-none custom-scrollbar shadow-inner"
                placeholder="在此粘贴研究文字内容，Gemini 将立即为您启动解析..."
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
              />
              
              <div className="mt-8 flex justify-end gap-4">
                <button 
                  onClick={() => setMode('grid')}
                  className="px-8 py-3 rounded-full text-[15px] font-bold text-gray-400 hover:text-gray-600 transition-colors"
                >
                  返回
                </button>
                <button 
                  onClick={handlePasteSubmit}
                  disabled={!pastedText.trim()}
                  className="px-10 py-3 bg-[#4285f4] text-white rounded-full text-[15px] font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 active:scale-95"
                >
                  开始解析
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SourceModal;
