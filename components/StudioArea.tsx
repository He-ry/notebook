
import React, { useState, useEffect } from 'react';
import { Note } from '../types';

interface AnalysisTask {
  id: string;
  type: string;
  title: string;
  status: 'analyzing' | 'completed';
  progress: number;
  timestamp: string;
}

interface StudioAreaProps {
  notes: Note[];
  isOpen: boolean;
  isEnabled: boolean;
  onAddNote: (note: Note) => void;
  onUpdateNotes: (notes: Note[]) => void;
  onToggleCollapse: () => void;
}

const StudioArea: React.FC<StudioAreaProps> = ({ notes, isOpen, isEnabled, onAddNote, onUpdateNotes, onToggleCollapse }) => {
  const [tasks, setTasks] = useState<AnalysisTask[]>([]);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<AnalysisTask | null>(null);

  const tools = [
    { title: '音频概览', icon: '🎧', color: 'bg-[#e8f0fe] text-blue-600' },
    { title: '视频概览', icon: '🎥', color: 'bg-[#e6f4ea] text-emerald-600' },
    { title: '思维导图', icon: '⛶', color: 'bg-[#fce4ec] text-pink-600' },
    { title: '报告', icon: '📋', color: 'bg-[#fef7e0] text-amber-600' },
    { title: '闪卡', icon: '🎴', color: 'bg-[#fce8e6] text-rose-600' },
    { title: '测验', icon: '❓', color: 'bg-[#e1f5fe] text-sky-600' },
    { title: '信息图', icon: '📊', color: 'bg-[#f3e5f5] text-purple-600', beta: true },
    { title: '演示文稿', icon: '📺', color: 'bg-[#f9fbe7] text-lime-600', beta: true },
    { title: '数据表格', icon: '📅', color: 'bg-[#f1f3f4] text-slate-600' },
  ];

  const handleToolClick = (tool: typeof tools[0]) => {
    if (!isEnabled) return;
    
    const newTask: AnalysisTask = {
      id: Math.random().toString(36).substr(2, 9),
      type: tool.title,
      title: tool.title,
      status: 'analyzing',
      progress: 0,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true })
    };
    
    setTasks(prev => [newTask, ...prev]);

    // Simulate completion
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setTasks(currentTasks => 
        currentTasks.map(t => t.id === newTask.id ? { ...t, progress } : t)
      );

      if (progress >= 100) {
        clearInterval(interval);
        setTasks(currentTasks => 
          currentTasks.map(t => t.id === newTask.id ? { ...t, status: 'completed' } : t)
        );
      }
    }, 200);
  };

  const confirmDeleteTask = () => {
    if (taskToDelete) {
      setTasks(prev => prev.filter(t => t.id !== taskToDelete.id));
      if (isPlaying === taskToDelete.id) setIsPlaying(null);
      setTaskToDelete(null);
    }
  };

  if (!isOpen) {
    return (
      <aside className="w-[72px] h-full flex flex-col items-center bg-white border-l border-gray-100 py-4 gap-3 overflow-y-auto custom-scrollbar">
        <button 
          onClick={onToggleCollapse}
          className="w-12 h-12 flex-shrink-0 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center hover:bg-gray-100 transition-colors mb-2"
          title="展开洞察区"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {tools.map((tool, i) => (
          <button 
            key={i} 
            onClick={() => {
              onToggleCollapse();
              handleToolClick(tool);
            }}
            className={`w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center text-lg shadow-sm border border-transparent transition-all ${
              isEnabled 
                ? `${tool.color.split(' ')[0]} hover:border-black/5 active:scale-95` 
                : 'bg-gray-100 text-gray-300 opacity-50 cursor-not-allowed'
            }`}
            title={tool.title}
            disabled={!isEnabled}
          >
            <span className={`${isEnabled ? 'grayscale-0' : 'grayscale'}`}>{tool.icon}</span>
          </button>
        ))}
        
        <div className="flex-1 min-h-[20px]" />
      </aside>
    );
  }

  return (
    <aside className="w-[380px] h-full flex flex-col bg-white shrink-0 border-l border-gray-100 overflow-hidden relative">
      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" onClick={() => setTaskToDelete(null)} />
          <div className="bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-6 w-full max-w-[280px] relative z-10 animate-in zoom-in-95 fade-in duration-200 flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-red-50 text-[#ef4444] rounded-full flex items-center justify-center mb-5">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h4 className="text-[17px] font-bold text-[#1f1f1f] mb-3">确定要删除该分析结果吗？</h4>
            <p className="text-[13px] text-gray-500 leading-relaxed mb-8 font-medium px-1">
              "{taskToDelete.title}" 将被永久移除。
            </p>
            <div className="flex flex-col gap-2.5 w-full">
              <button onClick={confirmDeleteTask} className="w-full py-3.5 bg-[#ef4444] text-white rounded-[20px] font-bold text-[14px] hover:bg-red-600 transition-all active:scale-[0.98]">确认删除</button>
              <button onClick={() => setTaskToDelete(null)} className="w-full py-3.5 bg-[#f8f9fa] text-gray-500 rounded-[20px] font-bold text-[14px] hover:bg-gray-100 transition-all active:scale-[0.98]">取消</button>
            </div>
          </div>
        </div>
      )}

      <div className="p-5 flex items-center justify-between shrink-0 border-b border-gray-50 h-[64px]">
        <div className="flex items-center gap-2 overflow-hidden">
           <svg className="w-5 h-5 text-blue-600 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v16H4V4zm2 2v12h12V6H6z"/></svg>
           <h2 className="text-[16px] font-black text-gray-800 truncate">笔记本洞察</h2>
        </div>
        <button 
          onClick={onToggleCollapse}
          className="p-1 hover:bg-gray-100 rounded-md text-gray-400 shrink-0"
          title="收起洞察区"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-8">
        <div className="grid grid-cols-2 gap-3">
          {tools.map((tool, i) => (
            <button 
              key={i} 
              disabled={!isEnabled}
              onClick={() => handleToolClick(tool)}
              className={`p-5 rounded-2xl flex flex-col items-start gap-4 transition-all text-left group relative border border-transparent active:scale-[0.98] ${
                isEnabled 
                  ? `${tool.color} hover:brightness-95 hover:border-black/5` 
                  : 'bg-gray-50 text-gray-300 opacity-60 cursor-not-allowed'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm border ${
                isEnabled ? 'bg-white/80 border-white' : 'bg-gray-100 border-gray-200 grayscale'
              }`}>
                {tool.icon}
              </div>
              <div className="flex flex-col">
                <span className={`text-[14px] font-black flex items-center gap-2 ${isEnabled ? '' : 'text-gray-400'}`}>
                  {tool.title}
                  {tool.beta && <span className={`px-1.5 py-0.5 text-[8px] rounded uppercase font-black ${isEnabled ? 'bg-black text-white' : 'bg-gray-200 text-gray-400'}`}>Beta</span>}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="pt-4 space-y-4 pb-12">
           <h3 className="text-[13px] font-black text-gray-400 uppercase tracking-widest">分析历史</h3>
           {tasks.length === 0 ? (
             <div className="p-6 bg-gray-50/50 rounded-2xl border border-gray-100 flex items-center justify-center text-center">
                <p className="text-[13px] text-gray-400 font-medium leading-relaxed">暂无记录</p>
             </div>
           ) : (
             <div className="space-y-4">
               {tasks.map(task => (
                 <div key={task.id} className="bg-white rounded-[22px] border border-gray-100 p-4 shadow-sm animate-in slide-in-from-bottom-2 duration-300">
                   {task.status === 'analyzing' ? (
                     <div className="flex items-center gap-4">
                       <div className="relative w-10 h-10 shrink-0">
                         <svg className="w-10 h-10 transform -rotate-90">
                           <circle cx="20" cy="20" r="18" fill="none" stroke="#f3f4f6" strokeWidth="3" className="scale-[0.5] origin-center" />
                           <circle cx="20" cy="20" r="18" fill="none" stroke="#3b82f6" strokeWidth="3" 
                             strokeDasharray={113.1} 
                             strokeDashoffset={113.1 - (113.1 * task.progress) / 100}
                             className="scale-[0.5] origin-center transition-all duration-300" 
                           />
                         </svg>
                         <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                         </div>
                       </div>
                       <div>
                         <h4 className="text-[15px] font-black text-gray-800">{task.title}</h4>
                         <p className="text-[12px] text-gray-400 font-bold">Gemini 正在分析...</p>
                       </div>
                     </div>
                   ) : (
                     <div className="space-y-4">
                       <div className="flex items-start justify-between">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md">
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                             </svg>
                           </div>
                           <div>
                             <h4 className="text-[15px] font-black text-gray-800">{task.title}</h4>
                             <p className="text-[12px] text-emerald-500 font-black">已完成 • {task.timestamp}</p>
                           </div>
                         </div>
                         <button onClick={() => setTaskToDelete(task)} className="text-gray-300 hover:text-gray-500 p-1">
                           <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                         </button>
                       </div>
                       
                       {task.type === '音频概览' && (
                         <div className="bg-[#f8f9fa] rounded-2xl p-4 flex items-center gap-4">
                           <button 
                             onClick={() => setIsPlaying(isPlaying === task.id ? null : task.id)}
                             className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:scale-105 transition-transform shrink-0"
                           >
                             {isPlaying === task.id ? (
                               <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                             ) : (
                               <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                             )}
                           </button>
                           <div className="flex-1 space-y-2">
                             <div className="h-1.5 bg-[#e9ecef] rounded-full overflow-hidden">
                               <div className={`h-full bg-blue-500 transition-all duration-300 ${isPlaying === task.id ? 'w-1/3' : 'w-0'}`}></div>
                             </div>
                             <div className="flex justify-between text-[11px] font-black text-gray-400">
                               <span>{isPlaying === task.id ? '02:14' : '00:00'}</span>
                               <span>06:42</span>
                             </div>
                           </div>
                         </div>
                       )}
                     </div>
                   )}
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>

      <div className="p-4 bg-white border-t border-gray-50 shrink-0">
        {!isEnabled ? (
          <div className="p-4 rounded-2xl border bg-gray-50 border-gray-100 grayscale opacity-50 flex items-center gap-4">
             <div className="w-8 h-8 rounded-full border-2 border-gray-200"></div>
             <div>
               <h4 className="text-[13px] font-bold text-gray-400">洞察就绪</h4>
               <p className="text-[11px] text-gray-400 font-medium">请先选择研究来源</p>
             </div>
          </div>
        ) : tasks.length > 0 && tasks[0].status === 'analyzing' ? (
           <div className="p-4 rounded-2xl border bg-[#f8fafd] border-blue-50 flex items-center gap-4 animate-in fade-in duration-300">
             <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
             <div>
               <h4 className="text-[13px] font-black text-gray-800">{tasks[0].title}</h4>
               <p className="text-[11px] text-blue-500 font-bold">正在为您生成见解...</p>
             </div>
          </div>
        ) : (
          <div className="text-center py-2">
            <p className="text-[11px] text-gray-400 font-black uppercase tracking-wider">选择上方工具开始深度分析</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default StudioArea;
