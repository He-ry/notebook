
import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Play, Pause, Download } from 'lucide-react';

interface EditorProps {
  task: any;
  onClose: () => void;
  onGenerate: (config: any) => void;
  isEditMode?: boolean;
  onSave?: (config: any) => void;
}

const MarkdownContent = ({ children }: { children: string }) => (
  <div className="markdown-content text-[14px] text-gray-700 leading-relaxed">
    <style>{`
      .markdown-content h1 { font-size: 1.5em; font-weight: 800; margin: 1em 0 0.5em; color: #1f2937; }
      .markdown-content h2 { font-size: 1.3em; font-weight: 700; margin: 1em 0 0.5em; color: #374151; }
      .markdown-content h3 { font-size: 1.1em; font-weight: 600; margin: 0.8em 0 0.4em; color: #4b5563; }
      .markdown-content p { margin: 0.5em 0; }
      .markdown-content ul, .markdown-content ol { margin: 0.5em 0; padding-left: 1.5em; }
      .markdown-content li { margin: 0.25em 0; }
      .markdown-content ul { list-style-type: disc; }
      .markdown-content ol { list-style-type: decimal; }
      .markdown-content code { background: #f3f4f6; padding: 0.15em 0.4em; border-radius: 4px; font-size: 0.9em; font-family: ui-monospace, monospace; }
      .markdown-content pre { background: #1f2937; color: #e5e7eb; padding: 1em; border-radius: 8px; overflow-x: auto; margin: 0.8em 0; }
      .markdown-content pre code { background: transparent; padding: 0; color: inherit; }
      .markdown-content blockquote { border-left: 3px solid #d1d5db; padding-left: 1em; margin: 0.8em 0; color: #6b7280; font-style: italic; }
      .markdown-content a { color: #3b82f6; text-decoration: underline; }
      .markdown-content a:hover { color: #2563eb; }
      .markdown-content table { border-collapse: collapse; width: 100%; margin: 0.8em 0; }
      .markdown-content th, .markdown-content td { border: 1px solid #e5e7eb; padding: 0.5em 0.8em; text-align: left; }
      .markdown-content th { background: #f9fafb; font-weight: 600; }
      .markdown-content hr { border: none; border-top: 1px solid #e5e7eb; margin: 1em 0; }
      .markdown-content strong { font-weight: 700; }
      .markdown-content em { font-style: italic; }
    `}</style>
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
      {children}
    </ReactMarkdown>
  </div>
);

const StudioEditorModal: React.FC<EditorProps> = ({ task, onClose, onGenerate, isEditMode, onSave }) => {
  const [config, setConfig] = useState<any>(task.config || {
    format: '', 
    lang: 'English', 
    length: '默认', 
    count: '标准 (默认)', 
    difficulty: '中等 (默认)', 
    style: 'auto', 
    orientation: '横向', 
    detail: '标准'
  });

  const isViewMode = task.status === 'success' || task.status === 'failure';

  const renderContent = () => {
    if (isViewMode) {
      return <ViewContent task={task} />;
    }
    
    switch (task.type) {
      case '音频概览': return <AudioEditor config={config} onChange={setConfig} />;
      case '视频概览': return <VideoEditor config={config} onChange={setConfig} />;
      case '测验': return <QuizEditor config={config} onChange={setConfig} />;
      case '闪卡': return <FlashcardEditor config={config} onChange={setConfig} />;
      case '信息图': return <InfographicEditor config={config} onChange={setConfig} />;
      case '演示文稿': return <PresentationEditor config={config} onChange={setConfig} />;
      case '数据表格': return <DataTableEditor config={config} onChange={setConfig} />;
      case '思维导图': return <MindmapEditor config={config} onChange={setConfig} />;
      case '报告': return <ReportEditor config={config} onChange={setConfig} />;
      default: return <div className="py-12 text-center text-gray-400 font-bold">该组件正在开发中...</div>;
    }
  };

  const getIcon = () => {
    if (task.status === 'failure') return '⚠️';
    const icons: any = { '音频概览': '🎧', '视频概览': '🎥', '测验': '❓', '闪卡': '🎴', '信息图': '📊', '演示文稿': '📺', '数据表格': '📅', '思维导图': '⛶', '报告': '📋' };
    return icons[task.type] || '✨';
  };

  const getTitle = () => {
    if (task.status === 'failure') return '失败详情';
    if (isViewMode) return `${task.type}详情`;
    if (isEditMode) return `编辑${task.type}配置`;
    return `创建${task.type}任务`;
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/5 backdrop-blur-sm transition-all duration-300" onClick={onClose} />
      
      <div className="w-full max-w-[720px] bg-white rounded-[32px] shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-sm">
              <span className="text-xl">{getIcon()}</span>
            </div>
            <h2 className="text-[18px] font-black text-gray-900 tracking-tight">{getTitle()}</h2>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-gradient-to-b from-gray-50/50 to-white">
          {renderContent()}
        </div>

        {!isViewMode && (
          <div className="px-8 py-5 border-t border-gray-100 flex justify-end gap-3 shrink-0 bg-white">
            {isEditMode ? (
              <>
                <button 
                  onClick={onClose} 
                  className="px-6 py-3 bg-gray-100 text-gray-600 rounded-2xl text-[14px] font-bold hover:bg-gray-200 transition-all"
                >
                  取消
                </button>
                <button 
                  onClick={() => onSave?.(config)} 
                  className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl text-[14px] font-bold hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-200/50 active:scale-[0.98]"
                >
                  保存
                </button>
              </>
            ) : (
              <button onClick={() => onGenerate(config)} className="px-8 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-2xl text-[14px] font-bold hover:from-blue-600 hover:to-indigo-600 transition-all shadow-lg shadow-blue-200/50 active:scale-[0.98]">
                生成
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const ViewContent = ({ task }: { task: any }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayAudio = () => {
    if (!task.filePath) return;

    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      if (!audioRef.current) {
        const audio = new Audio(task.filePath);
        audioRef.current = audio;
        
        audio.onloadedmetadata = () => {
          setAudioDuration(audio.duration);
        };
        
        audio.ontimeupdate = () => {
          setCurrentTime(audio.currentTime);
        };
        
        audio.onended = () => {
          setIsPlaying(false);
          setCurrentTime(0);
        };
        
        audio.onerror = () => {
          setIsPlaying(false);
        };
      }
      
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleDownload = async () => {
    if (!task.filePath) return;
    
    try {
      const response = await fetch(task.filePath);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${task.title}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('下载失败:', error);
    }
  };

  if (task.status === 'failure') {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-[28px] p-6 border border-red-100/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <span className="text-xl">⚠️</span>
            </div>
            <div>
              <h3 className="text-[15px] font-black text-gray-800">{task.title}</h3>
              <p className="text-[12px] text-red-500">{task.timestamp}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-red-100">
              <span className="text-[13px] text-gray-500">类型</span>
              <span className="text-[14px] font-bold text-gray-800">{task.type}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-red-100">
              <span className="text-[13px] text-gray-500">状态</span>
              <span className="px-3 py-1 bg-red-100 text-red-700 text-[12px] font-bold rounded-full">失败</span>
            </div>
          </div>
        </div>
        {task.reason && (
          <div className="bg-white rounded-[28px] p-5 border border-red-100">
            <p className="text-[12px] text-red-400 font-medium mb-2">失败原因</p>
            <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
              <MarkdownContent>{task.reason}</MarkdownContent>
            </div>
          </div>
        )}
      </div>
    );
  }

  if ((task.type === '音频概览' || task.type === '视频概览') && task.filePath) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-[28px] p-6 border border-blue-100/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-xl">{task.type === '音频概览' ? '🎧' : '🎥'}</span>
            </div>
            <div>
              <h3 className="text-[15px] font-black text-gray-800">{task.title}</h3>
              <p className="text-[12px] text-gray-500">{task.timestamp}</p>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={handlePlayAudio}
                className="w-14 h-14 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-200 transition-all hover:scale-105"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>
              <div className="flex-1 space-y-2">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: audioDuration > 0 ? `${(currentTime / audioDuration) * 100}%` : '0%' }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-bold text-gray-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(task.duration || audioDuration)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2 text-gray-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-[12px] font-medium">时长: {formatTime(task.duration || audioDuration)}</span>
              </div>
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 text-[12px] font-bold transition-colors"
              >
                <Download className="w-4 h-4" />
                下载音频
              </button>
            </div>
          </div>
        </div>
        
        {task.content && (
          <div className="bg-white rounded-[28px] p-5 border border-gray-100">
            <p className="text-[12px] text-gray-400 font-medium mb-3">音频脚本</p>
            <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
              <MarkdownContent>{task.content}</MarkdownContent>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (task.type === '思维导图' && task.content) {
    try {
      const mindmapData = typeof task.content === 'string' ? JSON.parse(task.content) : task.content;
      return (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-[28px] p-6 border border-pink-100/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
                <span className="text-xl">⛶</span>
              </div>
              <div>
                <h3 className="text-[15px] font-black text-gray-800">{task.title}</h3>
                <p className="text-[12px] text-gray-500">{task.timestamp}</p>
              </div>
            </div>
            <MindmapViewer data={mindmapData} />
          </div>
          {task.filePath && (
            <div className="bg-white rounded-[28px] p-5 border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-gray-400 font-medium mb-1">文件路径</p>
                  <a href={task.filePath} target="_blank" rel="noopener noreferrer" className="text-[14px] text-blue-600 hover:underline break-all font-medium">{task.filePath}</a>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    } catch {
      return <div className="text-center text-gray-400 py-12">无法解析思维导图数据</div>;
    }
  }

  if (task.type === '报告' && task.content) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-[28px] p-6 border border-amber-100/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <span className="text-xl">📋</span>
            </div>
            <div>
              <h3 className="text-[15px] font-black text-gray-800">{task.title}</h3>
              <p className="text-[12px] text-gray-500">{task.timestamp}</p>
            </div>
          </div>
          <div className="bg-white/60 rounded-2xl p-5 max-h-[400px] overflow-y-auto custom-scrollbar">
            <MarkdownContent>{task.content}</MarkdownContent>
          </div>
        </div>
        {task.filePath && (
          <div className="bg-white rounded-[28px] p-5 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-gray-400 font-medium mb-1">文件路径</p>
                <a href={task.filePath} target="_blank" rel="noopener noreferrer" className="text-[14px] text-blue-600 hover:underline break-all font-medium">{task.filePath}</a>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-[28px] p-6 border border-gray-100/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-black text-gray-800">{task.title}</h3>
            <p className="text-[12px] text-gray-500">{task.timestamp}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-[13px] text-gray-500">类型</span>
            <span className="text-[14px] font-bold text-gray-800">{task.type}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-[13px] text-gray-500">状态</span>
            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[12px] font-bold rounded-full">已完成</span>
          </div>
        </div>
      </div>
      {task.content && (
        <div className="bg-white rounded-[28px] p-5 border border-gray-100">
          <p className="text-[12px] text-gray-400 font-medium mb-2">内容</p>
          <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
            <MarkdownContent>{task.content}</MarkdownContent>
          </div>
        </div>
      )}
      {task.filePath && (
        <div className="bg-white rounded-[28px] p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] text-gray-400 font-medium mb-1">文件路径</p>
              <a href={task.filePath} target="_blank" rel="noopener noreferrer" className="text-[14px] text-blue-600 hover:underline break-all font-medium">{task.filePath}</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MindmapViewer = ({ data }: { data: any }) => {
  const renderNode = (node: any, level: number = 0) => {
    const colors = ['text-pink-600', 'text-blue-600', 'text-emerald-600', 'text-amber-600'];
    const bgColors = ['bg-pink-50', 'bg-blue-50', 'bg-emerald-50', 'bg-amber-50'];
    const color = colors[level % colors.length];
    const bgColor = bgColors[level % colors.length];
    
    return (
      <div className={`${level > 0 ? 'ml-6' : ''}`}>
        <div className={`flex items-center gap-2 py-2 px-3 rounded-xl ${level === 0 ? bgColor : ''}`}>
          {level > 0 && (
            <span className="w-5 h-5 flex items-center justify-center text-gray-300 text-[10px]">●</span>
          )}
          <span className={`${color} font-medium text-[14px]`}>{node.title}</span>
        </div>
        {node.children && node.children.length > 0 && (
          <div className="border-l-2 border-gray-100 ml-4">
            {node.children.map((child: any, index: number) => (
              <div key={index}>{renderNode(child, level + 1)}</div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white/60 rounded-2xl p-4 max-h-[400px] overflow-y-auto custom-scrollbar">
      <div className="font-mono">
        {renderNode(data)}
      </div>
    </div>
  );
};

const AudioEditor = ({ config, onChange }: any) => {
  const formats = [
    { id: 'deep_dive', title: '深入探究', desc: '两位主持人之间生动有趣的对话，旨在解读和关联来源中的主题' },
    { id: 'summary', title: '摘要', desc: '简短概要，旨在帮助您快速了解来源的核心思想' },
    { id: 'critique', title: '评论', desc: '对来源的专家评价，旨在提供建设性反馈，帮助您改进内容' },
    { id: 'debate', title: '辩论', desc: '两位主持人之间思维缜密的辩论，旨在阐明对来源的不同观点' }
  ];

  const dialects = [
    { id: 'none', title: '普通话' },
    { id: 'sichuan', title: '四川话' },
    { id: 'cantonese', title: '粤语' },
    { id: 'henan', title: '河南话' }
  ];

  if (!config.type) config.type = 'deep_dive';
  if (!config.length) config.length = 'medium';
  if (!config.dialect) config.dialect = 'none';
  if (config.enableEmotion === undefined) config.enableEmotion = true;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">格式</label>
        <div className="grid grid-cols-2 gap-4">
          {formats.map(f => (
            <button key={f.id} onClick={() => onChange({...config, type: f.id})} className={`p-5 text-left rounded-2xl border-2 transition-all ${config.type === f.id ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-100 hover:border-blue-200'}`}>
              <div className="flex justify-between items-start mb-2">
                <span className={`font-bold text-[15px] ${config.type === f.id ? 'text-blue-700' : 'text-gray-900'}`}>{f.title}</span>
                {config.type === f.id && <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4"><path d="M5 13l4 4L19 7" /></svg></div>}
              </div>
              <p className="text-[12px] text-gray-500 leading-relaxed">{f.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-6">
        <section>
          <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-4">时长</label>
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {[
              { id: 'short', title: '短' },
              { id: 'medium', title: '默认' },
              { id: 'long', title: '长' }
            ].map(l => (
              <button key={l.id} onClick={() => onChange({...config, length: l.id})} className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition-all ${config.length === l.id ? 'bg-white shadow text-blue-600' : 'text-gray-400'}`}>{l.title}</button>
            ))}
          </div>
        </section>
        <section>
          <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-4">方言</label>
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {dialects.map(d => (
              <button key={d.id} onClick={() => onChange({...config, dialect: d.id})} className={`flex-1 py-2.5 rounded-lg text-[13px] font-bold transition-all ${config.dialect === d.id ? 'bg-white shadow text-blue-600' : 'text-gray-400'}`}>{d.title}</button>
            ))}
          </div>
        </section>
      </div>

      <section>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
          <div>
            <p className="text-[14px] font-bold text-gray-800">语气词</p>
            <p className="text-[12px] text-gray-500">包含笑声、叹气、呼吸等语气词</p>
          </div>
          <button 
            onClick={() => onChange({...config, enableEmotion: !config.enableEmotion})}
            className={`w-12 h-7 rounded-full transition-all ${config.enableEmotion ? 'bg-blue-500' : 'bg-gray-300'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${config.enableEmotion ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </section>

      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-4">重点关注</label>
        <div className="space-y-3">
          <div className="flex gap-2">
            <input 
              type="text"
              className="flex-1 p-3 rounded-xl border-2 border-gray-100 bg-white text-[14px] font-medium outline-none focus:border-blue-200 transition-all"
              placeholder="输入关注点后按回车或点击添加..."
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const input = e.target as HTMLInputElement;
                  const value = input.value.trim();
                  if (value) {
                    const currentAreas = Array.isArray(config.focusAreas) ? config.focusAreas : [];
                    onChange({...config, focusAreas: [...currentAreas, value]});
                    input.value = '';
                  }
                }
              }}
            />
            <button 
              onClick={() => {
                const input = document.querySelector('input[placeholder*="输入关注点"]') as HTMLInputElement;
                const value = input?.value?.trim();
                if (value) {
                  const currentAreas = Array.isArray(config.focusAreas) ? config.focusAreas : [];
                  onChange({...config, focusAreas: [...currentAreas, value]});
                  if (input) input.value = '';
                }
              }}
              className="px-4 py-3 bg-blue-500 text-white rounded-xl text-[13px] font-bold hover:bg-blue-600 transition-all active:scale-[0.98]"
            >
              添加
            </button>
          </div>
          {Array.isArray(config.focusAreas) && config.focusAreas.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.focusAreas.map((area: string, index: number) => (
                <div key={index} className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-xl text-[13px] font-medium group">
                  <span>{area}</span>
                  <button 
                    onClick={() => {
                      const newAreas = config.focusAreas.filter((_: string, i: number) => i !== index);
                      onChange({...config, focusAreas: newAreas});
                    }}
                    className="w-4 h-4 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full transition-all"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const VideoEditor = ({ config, onChange }: any) => {
  const styles = [
    { id: 'auto', title: '自动选择', icon: '🔄' },
    { id: 'classic', title: '经典', icon: '🏛️' },
    { id: 'whiteboard', title: '白板', icon: '🎨' },
    { id: 'anime', title: '动漫', icon: '🎞️' }
  ];

  if (!config.format) config.format = '说明视频';

  return (
    <div className="space-y-10">
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">格式</label>
        <div className="grid grid-cols-2 gap-5">
          {['说明视频', '摘要'].map(t => (
            <button key={t} onClick={() => onChange({...config, format: t})} className={`p-7 text-left rounded-[32px] border-2 transition-all relative ${config.format === t ? 'bg-[#e8f0fe] border-[#4285f4]' : 'bg-white border-gray-100'}`}>
              <span className="font-black text-[16px] text-gray-900 block mb-2">{t}</span>
              <p className="text-[13px] text-gray-500 font-medium">{t === '说明视频' ? '结构清晰的完整概览' : '帮助快速掌握核心思想的摘要'}</p>
            </button>
          ))}
        </div>
      </section>
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">视觉风格</label>
        <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
          {styles.map(s => (
            <button key={s.id} onClick={() => onChange({...config, style: s.id})} className={`flex-shrink-0 w-32 h-32 rounded-[32px] border-2 flex flex-col items-center justify-center gap-3 transition-all ${config.style === s.id ? 'border-blue-500 bg-blue-50' : 'bg-white border-gray-100'}`}>
              <span className="text-3xl">{s.icon}</span>
              <span className="text-[12px] font-black text-gray-700">{s.title}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

const QuizEditor = ({ config, onChange, isFlashcard = false }: any) => {
  if (!config.count) config.count = '标准 (默认)';
  if (!config.difficulty) config.difficulty = '中等 (默认)';

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 gap-10">
        <section>
          <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">{isFlashcard ? '卡片数量' : '问题数量'}</label>
          <div className="flex bg-gray-50 p-1.5 rounded-full border border-gray-100">
            {['更少', '标准 (默认)', '更多'].map(l => (
              <button key={l} onClick={() => onChange({...config, count: l})} className={`flex-1 py-3 rounded-full text-[13px] font-black transition-all ${config.count === l ? 'bg-white shadow-md text-blue-600' : 'text-gray-400'}`}>{l}</button>
            ))}
          </div>
        </section>
        <section>
          <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">难度级别</label>
          <div className="flex bg-gray-50 p-1.5 rounded-full border border-gray-100">
            {['简单', '中等 (默认)', '困难'].map(l => (
              <button key={l} onClick={() => onChange({...config, difficulty: l})} className={`flex-1 py-3 rounded-full text-[13px] font-black transition-all ${config.difficulty === l ? 'bg-white shadow-md text-blue-600' : 'text-gray-400'}`}>{l}</button>
            ))}
          </div>
        </section>
      </div>
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">主题应该是什么？</label>
        <textarea className="w-full p-10 rounded-[48px] border-4 border-blue-50 bg-white h-52 text-[16px] font-bold outline-none transition-all resize-none" placeholder="描述特定的范围或主题..." value={config.theme || ''} onChange={e => onChange({...config, theme: e.target.value})} />
      </section>
    </div>
  );
};

const FlashcardEditor = (props: any) => <QuizEditor {...props} isFlashcard />;

const MindmapEditor = ({ config, onChange }: any) => {
  const styles = [
    { id: 'simple', title: '简洁', desc: '简洁明了的结构' },
    { id: 'detailed', title: '详细', desc: '详细展开的内容' },
    { id: 'academic', title: '学术', desc: '学术严谨的表达' }
  ];

  const depths = [
    { id: 2, title: '简洁', desc: '2层，约15个节点' },
    { id: 3, title: '默认', desc: '3层，约30个节点' },
    { id: 4, title: '详细', desc: '4层，约50个节点' }
  ];

  if (!config.style) config.style = 'simple';
  if (!config.depth) config.depth = 3;

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">风格</label>
        <div className="grid grid-cols-3 gap-4">
          {styles.map(s => (
            <button key={s.id} onClick={() => onChange({...config, style: s.id})} className={`p-5 text-left rounded-2xl border-2 transition-all ${config.style === s.id ? 'bg-[#fce4ec] border-pink-500' : 'bg-white border-gray-100 hover:border-pink-100'}`}>
              <span className={`font-black text-[14px] block mb-1 ${config.style === s.id ? 'text-pink-700' : 'text-gray-900'}`}>{s.title}</span>
              <p className="text-[12px] text-gray-500">{s.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">层级深度</label>
        <div className="grid grid-cols-3 gap-4">
          {depths.map(d => (
            <button key={d.id} onClick={() => onChange({...config, depth: d.id})} className={`p-5 text-left rounded-2xl border-2 transition-all ${config.depth === d.id ? 'bg-[#fce4ec] border-pink-500' : 'bg-white border-gray-100 hover:border-pink-100'}`}>
              <span className={`font-black text-[14px] block mb-1 ${config.depth === d.id ? 'text-pink-700' : 'text-gray-900'}`}>{d.title}</span>
              <p className="text-[12px] text-gray-500">{d.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">中心主题（可选）</label>
        <input 
          type="text"
          className="w-full p-5 rounded-2xl border-2 border-gray-100 bg-white text-[15px] font-medium outline-none focus:border-pink-200 transition-all"
          placeholder="不填则自动生成..."
          value={config.centralTopic || ''}
          onChange={e => onChange({...config, centralTopic: e.target.value})}
        />
      </section>

      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">重点关注（可选）</label>
        <textarea 
          className="w-full p-6 rounded-[28px] border-2 border-gray-100 bg-white h-32 text-[15px] font-medium outline-none resize-none focus:border-pink-200 transition-all"
          placeholder="指定 AI 应重点关注的内容..."
          value={config.focus || ''}
          onChange={e => onChange({...config, focus: e.target.value})}
        />
      </section>
    </div>
  );
};

const InfographicEditor = ({ config, onChange }: any) => (
  <div className="space-y-10">
    <div className="grid grid-cols-2 gap-10">
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">方向</label>
        <div className="flex bg-gray-100 p-1 rounded-2xl">
          {['横向', '纵向'].map(o => (
            <button key={o} onClick={() => onChange({...config, orientation: o})} className={`flex-1 py-4 rounded-xl text-[13px] font-black transition-all ${config.orientation === o ? 'bg-white shadow text-blue-600' : 'text-gray-400'}`}>{o}</button>
          ))}
        </div>
      </section>
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">详细程度</label>
        <div className="flex bg-gray-100 p-1 rounded-2xl">
          {['简短', '标准', '详细'].map(d => (
            <button key={d} onClick={() => onChange({...config, detail: d})} className={`flex-1 py-4 rounded-xl text-[13px] font-black transition-all ${config.detail === d ? 'bg-white shadow text-blue-600' : 'text-gray-400'}`}>{d}</button>
          ))}
        </div>
      </section>
    </div>
    <textarea className="w-full p-8 rounded-[36px] border-2 border-gray-100 h-44 resize-none" placeholder="指定风格或侧重点..." value={config.desc || ''} onChange={e => onChange({...config, desc: e.target.value})} />
  </div>
);

const PresentationEditor = ({ config, onChange }: any) => (
  <div className="space-y-10">
    <div className="grid grid-cols-2 gap-5">
      {['详细演示文稿', '演示用幻灯片'].map(t => (
        <button key={t} onClick={() => onChange({...config, format: t})} className={`p-8 text-left rounded-[32px] border-2 transition-all ${config.format === t ? 'bg-[#e8f0fe] border-[#4285f4]' : 'bg-white border-gray-100'}`}>
          <span className="block font-black text-[17px] mb-2">{t}</span>
          <p className="text-[13px] text-gray-500">{t === '详细演示文稿' ? '适合邮件发送' : '简洁直观'}</p>
        </button>
      ))}
    </div>
    <textarea className="w-full p-8 rounded-[36px] border-2 border-gray-100 h-40 resize-none" placeholder="描述大纲或受众..." value={config.desc || ''} onChange={e => onChange({...config, desc: e.target.value})} />
  </div>
);

const DataTableEditor = ({ config, onChange }: any) => (
  <div className="space-y-10">
    <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">描述数据表格</label>
    <textarea className="w-full p-10 rounded-[48px] border-4 border-gray-50 h-56 font-bold text-gray-700 resize-none" placeholder="列出核心发现、引文或按城市分组的度假地..." value={config.desc || ''} onChange={e => onChange({...config, desc: e.target.value})} />
  </div>
);

const ReportEditor = ({ config, onChange }: any) => {
  if (!config.length) config.length = '标准';
  
  return (
    <div className="space-y-10">
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">报告长度</label>
        <div className="flex bg-gray-100 p-1.5 rounded-full border border-gray-100">
          {['简短', '标准', '详细'].map(l => (
            <button key={l} onClick={() => onChange({...config, length: l})} className={`flex-1 py-3 rounded-full text-[13px] font-black transition-all ${config.length === l ? 'bg-white shadow-md text-blue-600' : 'text-gray-400'}`}>{l}</button>
          ))}
        </div>
      </section>
      <section>
        <label className="block text-[13px] font-black text-gray-400 uppercase tracking-[2px] mb-5">报告主题</label>
        <textarea className="w-full p-8 rounded-[36px] border-2 border-gray-100 h-44 resize-none" placeholder="描述报告的主题或侧重点..." value={config.focus || ''} onChange={e => onChange({...config, focus: e.target.value})} />
      </section>
    </div>
  );
};

export default StudioEditorModal;
