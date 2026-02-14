
import React, { useState } from 'react';
import { Note, Notebook } from '../types';
import { GoogleGenAI } from "@google/genai";
import StudioEditorModal from './StudioEditorModal';

// 定义分析任务的接口
interface AnalysisTask {
  id: string;
  type: string;
  title: string;
  status: 'analyzing' | 'completed';
  progress: number;
  timestamp: string;
  config?: any; // 存储任务的个性化配置
}

interface StudioAreaProps {
  notes: Note[];
  isOpen: boolean;
  isEnabled: boolean;
  onAddNote: (note: Note) => void;
  onUpdateNotes: (notes: Note[]) => void;
  onToggleCollapse: () => void;
  notebook: Notebook;
  selectedSourceIds: string[];
}

const StudioArea: React.FC<StudioAreaProps> = ({ notes, isOpen, isEnabled, onAddNote, onUpdateNotes, onToggleCollapse, notebook, selectedSourceIds }) => {
  const [tasks, setTasks] = useState<AnalysisTask[]>([]);
  const [taskToDelete, setTaskToDelete] = useState<AnalysisTask | null>(null);
  const [editingTask, setEditingTask] = useState<AnalysisTask | null>(null);

  // ================= 1. 工具列表定义 =================
  const tools = [
    { title: '音频概览', icon: '🎧', color: 'bg-[#e8f0fe] text-blue-600' },
    { title: '视频概览', icon: '🎥', color: 'bg-[#e6f4ea] text-emerald-600' },
    { title: '思维导图', icon: '⛶', color: 'bg-[#fce4ec] text-pink-600' },
    { title: '闪卡', icon: '🎴', color: 'bg-[#fce8e6] text-rose-600' },
    { title: '测验', icon: '❓', color: 'bg-[#e1f5fe] text-sky-600' },
    { title: '信息图', icon: '📊', color: 'bg-[#f3e5f5] text-purple-600', beta: true },
    { title: '演示文稿', icon: '📺', color: 'bg-[#f9fbe7] text-lime-600', beta: true },
    { title: '数据表格', icon: '📅', color: 'bg-[#f1f3f4] text-slate-600' },
  ];

  // ================= 2. 交互逻辑处理 =================

  /**
   * 逻辑 A: 点击卡片主体 - 直接以默认配置运行
   */
  const handleDirectRun = (tool: typeof tools[0]) => {
    if (!isEnabled) return;
    const newTask: AnalysisTask = {
      id: Math.random().toString(36).substr(2, 9),
      type: tool.title,
      title: tool.title,
      status: 'analyzing',
      progress: 0,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      config: {} // 使用空配置（默认值）
    };
    setTasks(prev => [newTask, ...prev]);
    executeAnalysis(newTask, {});
  };

  /**
   * 逻辑 B: 点击右上角铅笔 - 弹出编辑器进行配置
   */
  const handleOpenEditor = (e: React.MouseEvent, tool: typeof tools[0]) => {
    e.stopPropagation(); // 关键：阻止冒泡，防止触发卡片的直接运行逻辑
    if (!isEnabled) return;
    setEditingTask({
      id: Math.random().toString(36).substr(2, 9),
      type: tool.title,
      title: tool.title,
      status: 'completed',
      progress: 0,
      timestamp: '',
      config: {} 
    });
  };

  /**
   * 核心 AI 分析执行函数
   */
  const executeAnalysis = async (task: AnalysisTask, config: any) => {
    const taskId = task.id;
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const selectedSources = notebook.sources.filter(s => selectedSourceIds.includes(s.id));
      const contextText = selectedSources.map(s => `[Source: ${s.title}]\n${s.content}`).join('\n\n');

      let progressValue = 0;
      const progressTimer = setInterval(() => {
        progressValue = Math.min(95, progressValue + 5);
        setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? { ...t, progress: progressValue } : t));
      }, 400);

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Task: ${task.type}\nConfig: ${JSON.stringify(config)}\nContext: ${contextText}`,
      });

      clearInterval(progressTimer);

      if (response.text) {
        onAddNote({
          id: Date.now().toString(),
          title: `${task.type}: ${selectedSources[0]?.title.slice(0, 15) || '分析'}`,
          content: response.text,
          color: tools.find(t => t.title === task.type)?.color.split(' ')[0] || 'bg-gray-50'
        });
      }

      setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? { ...t, progress: 100, status: 'completed' } : t));
    } catch (error) {
      setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? { ...t, status: 'completed', title: `${task.type} (失败)` } : t));
    }
  };

  /**
   * 编辑器点击“生成”后的回调
   */
  const handleGenerateFromEditor = (config: any) => {
    if (!editingTask) return;
    const taskToRun: AnalysisTask = {
      ...editingTask,
      status: 'analyzing',
      progress: 0,
      config: config,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    };
    
    setTasks(prev => [taskToRun, ...prev]);
    setEditingTask(null);
    executeAnalysis(taskToRun, config);
  };

  // ================= 3. 渲染视图 =================

  // 折叠状态渲染
  if (!isOpen) {
    return (
      <aside className="w-[72px] h-full flex flex-col items-center bg-white border-l border-gray-100 py-4 gap-3">
        <button onClick={onToggleCollapse} className="w-12 h-12 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center hover:bg-gray-100 transition-colors mb-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
        </button>
        {tools.map((tool, i) => (
          <button key={i} onClick={() => handleDirectRun(tool)} disabled={!isEnabled} className={`w-12 h-12 rounded-full flex items-center justify-center text-lg shadow-sm border border-transparent transition-all ${isEnabled ? `${tool.color.split(' ')[0]} hover:scale-110` : 'bg-gray-100 opacity-50 cursor-not-allowed'}`}>
            <span>{tool.icon}</span>
          </button>
        ))}
      </aside>
    );
  }

  // 展开状态渲染
  return (
    <aside className="w-[380px] h-full flex flex-col bg-white shrink-0 border-l border-gray-100 overflow-hidden relative">
      {/* 4. 配置弹窗组件 */}
      {editingTask && (
        <StudioEditorModal 
          task={editingTask} 
          onClose={() => setEditingTask(null)} 
          onGenerate={handleGenerateFromEditor} 
        />
      )}

      {/* 删除确认遮罩 */}
      {taskToDelete && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={() => setTaskToDelete(null)} />
          <div className="bg-white rounded-[32px] shadow-2xl p-6 w-full max-w-[280px] relative z-10 text-center animate-in zoom-in-95 duration-200">
             <h4 className="text-[17px] font-bold text-gray-800 mb-6">确定删除此记录？</h4>
             <div className="flex flex-col gap-2">
               <button onClick={() => { setTasks(prev => prev.filter(t => t.id !== taskToDelete.id)); setTaskToDelete(null); }} className="w-full py-3 bg-red-500 text-white rounded-2xl font-bold">删除</button>
               <button onClick={() => setTaskToDelete(null)} className="w-full py-3 bg-gray-50 text-gray-400 rounded-2xl font-bold">取消</button>
             </div>
          </div>
        </div>
      )}

      {/* 头部 */}
      <div className="p-5 flex items-center justify-between shrink-0 border-b border-gray-50 h-[64px]">
        <div className="flex items-center gap-2">
           <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v16H4V4zm2 2v12h12V6H6z"/></svg>
           <h2 className="text-[16px] font-black text-gray-800">笔记本洞察</h2>
        </div>
        <button onClick={onToggleCollapse} className="p-1 text-gray-400 hover:bg-gray-100 rounded-md">
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* 主滚动区域 */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-8">
        
        {/* ================= 5. 工具卡片网格 ================= */}
        <div className="grid grid-cols-2 gap-3">
          {tools.map((tool, i) => (
            <div key={i} className="relative group">
              {/* 卡片主体：点击直接运行 */}
              <button 
                disabled={!isEnabled} 
                onClick={() => handleDirectRun(tool)} 
                className={`w-full p-5 rounded-[24px] flex flex-col items-start gap-4 transition-all text-left border border-transparent active:scale-[0.98] ${isEnabled ? `${tool.color} hover:brightness-95` : 'bg-gray-50 text-gray-300 opacity-60 cursor-not-allowed'}`}
              >
                <div className="w-10 h-10 rounded-xl bg-white/90 flex items-center justify-center text-xl shadow-sm">{tool.icon}</div>
                <span className="text-[14px] font-black flex items-center gap-2">{tool.title} {tool.beta && <span className="px-1 text-[8px] bg-black text-white rounded">BETA</span>}</span>
              </button>

              {/* 右上角笔图标：点击打开编辑器 */}
              {isEnabled && (
                <button 
                  onClick={(e) => handleOpenEditor(e, tool)}
                  className="absolute top-3 right-3 p-2 bg-white/40 hover:bg-white text-gray-500 hover:text-blue-600 rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-sm backdrop-blur-sm border border-white/50"
                  title="自定义配置"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>

        {/* ================= 6. 分析历史列表 ================= */}
        <div className="pt-4 space-y-4 pb-12">
           <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest px-1">分析历史</h3>
           {tasks.length === 0 ? (
             <div className="py-12 text-center text-gray-300 font-bold text-sm bg-gray-50/50 rounded-2xl border border-dashed border-gray-100">暂无分析历史</div>
           ) : (
             <div className="space-y-3">
               {tasks.map(task => (
                 <div key={task.id} className="bg-white rounded-[24px] border border-gray-100 p-4 shadow-sm group hover:border-blue-100 transition-all">
                   {task.status === 'analyzing' ? (
                     <div className="flex items-center gap-4 py-2">
                       <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                       <span className="text-sm font-bold text-gray-400">正在生成{task.type}...</span>
                     </div>
                   ) : (
                     <div className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                         </div>
                         <div>
                           <h4 className="text-[14px] font-bold text-gray-800">{task.title}</h4>
                           <p className="text-[11px] text-gray-400 font-bold">{task.timestamp}</p>
                         </div>
                       </div>
                       <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          {/* 历史记录里的编辑：修改配置并重跑 */}
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingTask(task); }} 
                            className="p-2 text-gray-300 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          {/* 删除历史 */}
                          <button onClick={() => setTaskToDelete(task)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                       </div>
                     </div>
                   )}
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>
    </aside>
  );
};

export default StudioArea;
