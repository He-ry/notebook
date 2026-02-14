
import React, { useState, useEffect, useRef } from 'react';
import { Note, Source } from '../types';
import StudioEditorModal from './StudioEditorModal';
import { notebookApi, PodcastConfig, Mission, MindMapConfig, MissionConfig } from '../api/notebook';
import { useToast } from './Toast';
import { 
  Headphones, 
  Video, 
  Network, 
  ClipboardList, 
  BookMarked, 
  FileQuestion, 
  BarChart3, 
  Presentation, 
  List,
  Pencil,
  Eye,
  Download
} from 'lucide-react';

interface AnalysisTask {
  id: string;
  type: string;
  title: string;
  status: 'pending' | 'processing' | 'success' | 'failure';
  progress: number;
  timestamp: string;
  config?: PodcastConfig;
  filePath?: string;
  duration?: number;
  content?: string;
  reason?: string;
}

interface StudioAreaProps {
  notes: Note[];
  isOpen: boolean;
  isEnabled: boolean;
  hasFailedSource?: boolean;
  onAddNote: (note: Note) => void;
  onUpdateNotes: (notes: Note[]) => void;
  onToggleCollapse: () => void;
  notebookId: string;
  sources: Source[];
  refreshKey?: number;
  missionConfig?: MissionConfig;
  onUpdateMissionConfig?: (config: MissionConfig) => void;
}

const StudioArea: React.FC<StudioAreaProps> = ({ notes, isOpen, isEnabled, hasFailedSource, onAddNote, onUpdateNotes, onToggleCollapse, notebookId, sources, refreshKey, missionConfig, onUpdateMissionConfig }) => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<AnalysisTask[]>([]);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [taskToDelete, setTaskToDelete] = useState<AnalysisTask | null>(null);
  const [editingTask, setEditingTask] = useState<AnalysisTask | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [newTaskId, setNewTaskId] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayAudio = (task: AnalysisTask) => {
    if (!task.filePath) {
      showToast('音频文件不存在', 'error');
      return;
    }

    if (isPlaying === task.id) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(null);
      setCurrentTime(0);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      
      setCurrentTime(0);
      setAudioDuration(0);
      
      const audio = new Audio(task.filePath);
      audioRef.current = audio;
      
      audio.onloadedmetadata = () => {
        setAudioDuration(audio.duration);
      };
      
      audio.ontimeupdate = () => {
        setCurrentTime(audio.currentTime);
      };
      
      audio.onended = () => {
        setIsPlaying(null);
        setCurrentTime(0);
        audioRef.current = null;
      };
      
      audio.onerror = () => {
        showToast('音频加载失败', 'error');
        setIsPlaying(null);
        audioRef.current = null;
      };
      
      audio.play();
      setIsPlaying(task.id);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const tools = [
    { title: '音频概览', icon: Headphones, color: 'bg-blue-50/70 text-blue-600 border-blue-100', glow: 'shadow-blue-200', pencil: true },
    { title: '视频概览', icon: Video, color: 'bg-emerald-50/70 text-emerald-600 border-emerald-100', glow: 'shadow-emerald-200', pencil: true },
    { title: '思维导图', icon: Network, color: 'bg-pink-50/70 text-pink-600 border-pink-100', glow: 'shadow-pink-200', pencil: false },
    { title: '报告', icon: ClipboardList, color: 'bg-amber-50/70 text-amber-600 border-amber-100', glow: 'shadow-amber-200', pencil: false },
    { title: '闪卡', icon: BookMarked, color: 'bg-orange-50/70 text-orange-600 border-orange-100', glow: 'shadow-orange-200', pencil: true },
    { title: '测验', icon: FileQuestion, color: 'bg-sky-50/70 text-sky-600 border-sky-100', glow: 'shadow-sky-200', pencil: true },
    { title: '信息图', icon: BarChart3, color: 'bg-purple-50/70 text-purple-600 border-purple-100', glow: 'shadow-purple-200', pencil: true, beta: true },
    { title: '演示文稿', icon: Presentation, color: 'bg-lime-50/70 text-lime-600 border-lime-100', glow: 'shadow-lime-200', pencil: true, beta: true },
    { title: '数据表格', icon: List, color: 'bg-slate-100/70 text-slate-600 border-slate-200', glow: 'shadow-slate-300', pencil: true },
  ];

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const missions = await notebookApi.getMissionList(notebookId);
        const convertedTasks: AnalysisTask[] = missions.map(m => {
          let status: 'pending' | 'processing' | 'success' | 'failure' = 'pending';
          if (m.status === 'processing') status = 'processing';
          else if (m.status === 'success') status = 'success';
          else if (m.status === 'failure') status = 'failure';
          
          return {
            id: m.id,
            type: m.type === 'audio_overview' ? '音频概览' : m.type === 'mind_map' ? '思维导图' : m.type,
            title: m.title,
            status,
            progress: m.status === 'success' ? 100 : m.status === 'processing' ? 50 : 0,
            timestamp: new Date(m.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true }),
            filePath: m.filePath || undefined,
            duration: m.duration || undefined,
            content: m.content || undefined,
            reason: m.reason || undefined
          };
        });
        
        const existingIds = new Set(tasks.map(t => t.id));
        const newTasks = convertedTasks.filter(t => !existingIds.has(t.id));
        
        if (newTasks.length > 0) {
          setNewTaskId(newTasks[0].id);
          setTimeout(() => setNewTaskId(null), 2000);
        }
        
        setTasks(convertedTasks);
      } catch (error) {
        console.error('获取任务列表失败:', error);
      }
    };
    
    fetchMissions();
  }, [notebookId, refreshKey]);

  useEffect(() => {
    const hasProcessing = tasks.some(t => t.status === 'pending' || t.status === 'processing');
    
    if (hasProcessing && !pollingRef.current) {
      pollingRef.current = setInterval(async () => {
        try {
          const missions = await notebookApi.getMissionList(notebookId);
          setTasks(prev => {
            const updatedTasks = prev.map(task => {
              const mission = missions.find(m => m.id === task.id);
              if (mission && (task.status === 'pending' || task.status === 'processing')) {
                let newStatus: 'pending' | 'processing' | 'success' | 'failure' = 'pending';
                if (mission.status === 'processing') newStatus = 'processing';
                else if (mission.status === 'success') newStatus = 'success';
                else if (mission.status === 'failure') newStatus = 'failure';
                
                return {
                  ...task,
                  status: newStatus,
                  progress: mission.status === 'success' ? 100 : mission.status === 'processing' ? Math.min(task.progress + 10, 90) : task.progress,
                  filePath: mission.filePath || undefined,
                  duration: mission.duration || undefined,
                  content: mission.content || undefined,
                  reason: mission.reason || undefined
                };
              }
              return task;
            });
            return updatedTasks;
          });
        } catch (error) {
          console.error('轮询任务状态失败:', error);
        }
      }, 5000);
    } else if (!hasProcessing && pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [tasks, notebookId]);

  const getSuccessSourceIds = () => {
    return sources.filter(s => s.analysisStatus === 'success').map(s => s.id);
  };

  const handleDirectRun = async (tool: typeof tools[0]) => {
    if (!isEnabled || hasFailedSource) return;
    
    const repositoryIds = getSuccessSourceIds();
    if (repositoryIds.length === 0) return;

    if (tool.title === '音频概览' || tool.title === '视频概览') {
      handleOpenEditor({ stopPropagation: () => {} } as React.MouseEvent, tool, false);
      return;
    }

    if (tool.title === '思维导图') {
      try {
        const mission = await notebookApi.createMindmap(notebookId, repositoryIds, tool.title, {
          depth: 3,
          style: 'simple'
        });
        
        const newTask: AnalysisTask = {
          id: mission.id,
          type: tool.title,
          title: mission.title,
          status: 'pending',
          progress: 0,
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true }),
          config: { depth: 3, style: 'simple' }
        };
        
        setTasks(prev => [newTask, ...prev]);
        setNewTaskId(mission.id);
        setTimeout(() => setNewTaskId(null), 2000);
        showToast('添加分析任务成功', 'success');
      } catch (error) {
        console.error('创建思维导图失败:', error);
        showToast('添加分析任务失败', 'error');
      }
      return;
    }
    
    const newTask: AnalysisTask = {
      id: Math.random().toString(36).substr(2, 9),
      type: tool.title,
      title: tool.title,
      status: 'pending',
      progress: 0,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      config: {}
    };
    
    setTasks(prev => [newTask, ...prev]);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setTasks(currentTasks => 
        currentTasks.map(t => t.id === newTask.id ? { ...t, progress } : t)
      );

      if (progress >= 100) {
        clearInterval(interval);
        setTasks(currentTasks => 
          currentTasks.map(t => t.id === newTask.id ? { ...t, status: 'success' } : t)
        );
      }
    }, 200);
  };

  const handleOpenEditor = (e: React.MouseEvent, tool: typeof tools[0], isEdit: boolean = true) => {
    e.stopPropagation();
    if (!isEnabled || hasFailedSource) return;
    
    const configKey = tool.title === '音频概览' ? 'audio_overview' : 
                      tool.title === '视频概览' ? 'video_overview' :
                      tool.title === '思维导图' ? 'mind_map' : tool.title;
    
    let initialConfig: any = {};
    if (missionConfig && missionConfig[configKey as keyof MissionConfig]) {
      initialConfig = missionConfig[configKey as keyof MissionConfig] || {};
    }
    
    setIsEditMode(isEdit);
    setEditingTask({
      id: Math.random().toString(36).substr(2, 9),
      type: tool.title,
      title: tool.title,
      status: 'pending',
      progress: 0,
      timestamp: '',
      config: initialConfig
    });
  };

  const handleSaveConfig = async (config: any) => {
    if (!editingTask) return;

    try {
      const configType = editingTask.type === '音频概览' ? 'audio_overview' : 
                         editingTask.type === '视频概览' ? 'video_overview' :
                         editingTask.type === '思维导图' ? 'mind_map' : editingTask.type;

      const parseFocusAreas = (areas: any): string[] => {
        if (!areas) return [];
        if (Array.isArray(areas)) return areas;
        if (typeof areas === 'string') {
          try {
            const parsed = JSON.parse(areas);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }
        return [];
      };

      let newMissionConfig: MissionConfig = { ...missionConfig };

      if (configType === 'audio_overview' || configType === 'video_overview') {
        const podcastConfig: PodcastConfig = {
          type: config.type || 'deep_dive',
          length: config.length || 'medium',
          dialect: config.dialect || 'none',
          enableEmotion: config.enableEmotion !== false,
          focusAreas: parseFocusAreas(config.focusAreas),
          customPrompt: config.customPrompt
        };
        await notebookApi.updateMissionConfig({
          notebookId,
          configType,
          podcastConfig
        });
        newMissionConfig = {
          ...newMissionConfig,
          [configType]: podcastConfig
        };
      } else if (configType === 'mind_map') {
        const mindMapConfig: MindMapConfig = {
          depth: config.depth || 3,
          style: config.style || 'simple',
          centralTopic: config.centralTopic,
          focusAreas: parseFocusAreas(config.focusAreas),
          customPrompt: config.customPrompt
        };
        await notebookApi.updateMissionConfig({
          notebookId,
          configType,
          mindMapConfig
        });
        newMissionConfig = {
          ...newMissionConfig,
          mind_map: mindMapConfig
        };
      }

      onUpdateMissionConfig?.(newMissionConfig);
      showToast('配置保存成功', 'success');
      setEditingTask(null);
      setIsEditMode(false);
    } catch (error: any) {
      console.error('保存配置失败:', error);
      showToast(error.message || '保存配置失败', 'error');
    }
  };

  const handleGenerateFromEditor = async (config: any) => {
    if (!editingTask) return;
    
    const repositoryIds = getSuccessSourceIds();
    if (repositoryIds.length === 0) return;

    const parseFocusAreas = (areas: any): string[] | undefined => {
      if (!areas) return undefined;
      if (Array.isArray(areas) && areas.length > 0) return areas;
      if (typeof areas === 'string') {
        try {
          const parsed = JSON.parse(areas);
          return Array.isArray(parsed) && parsed.length > 0 ? parsed : undefined;
        } catch {
          return undefined;
        }
      }
      return undefined;
    };

    if (editingTask.type === '音频概览') {
      try {
        const podcastConfig: PodcastConfig = {
          type: config.type || 'deep_dive',
          length: config.length || 'medium',
          dialect: config.dialect || 'none',
          enableEmotion: config.enableEmotion !== false,
          focusAreas: parseFocusAreas(config.focusAreas)
        };
        
        const mission = await notebookApi.createPodcast(notebookId, repositoryIds, editingTask.title, podcastConfig);
        
        const taskToRun: AnalysisTask = {
          ...editingTask,
          id: mission.id,
          status: 'pending',
          progress: 0,
          config: podcastConfig,
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true })
        };
        
        setTasks(prev => [taskToRun, ...prev]);
        setNewTaskId(mission.id);
        setTimeout(() => setNewTaskId(null), 2000);
        setEditingTask(null);
        showToast('添加分析任务成功', 'success');
      } catch (error) {
        console.error('创建播客失败:', error);
        showToast('添加分析任务失败', 'error');
      }
      return;
    }

    if (editingTask.type === '思维导图') {
      try {
        const mindmapConfig = {
          depth: config.depth || 3,
          style: config.style || 'simple',
          centralTopic: config.centralTopic || undefined,
          focusAreas: config.focus ? [config.focus] : undefined
        };
        
        const mission = await notebookApi.createMindmap(notebookId, repositoryIds, editingTask.title, mindmapConfig);
        
        const taskToRun: AnalysisTask = {
          ...editingTask,
          id: mission.id,
          status: 'pending',
          progress: 0,
          config: mindmapConfig,
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true })
        };
        
        setTasks(prev => [taskToRun, ...prev]);
        setNewTaskId(mission.id);
        setTimeout(() => setNewTaskId(null), 2000);
        setEditingTask(null);
        showToast('添加分析任务成功', 'success');
      } catch (error) {
        console.error('创建思维导图失败:', error);
        showToast('添加分析任务失败', 'error');
      }
      return;
    }
    
    const taskToRun: AnalysisTask = {
      ...editingTask,
      status: 'pending',
      progress: 0,
      config: config,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: true })
    };
    
    setTasks(prev => [taskToRun, ...prev]);
    setEditingTask(null);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setTasks(currentTasks => 
        currentTasks.map(t => t.id === taskToRun.id ? { ...t, progress } : t)
      );

      if (progress >= 100) {
        clearInterval(interval);
        setTasks(currentTasks => 
          currentTasks.map(t => t.id === taskToRun.id ? { ...t, status: 'success' } : t)
        );
      }
    }, 200);
  };

  const confirmDeleteTask = async () => {
    if (taskToDelete) {
      try {
        await notebookApi.deleteMission(taskToDelete.id);
        setTasks(prev => prev.filter(t => t.id !== taskToDelete.id));
        if (isPlaying === taskToDelete.id) {
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }
          setIsPlaying(null);
          setCurrentTime(0);
        }
        showToast('删除成功', 'success');
      } catch (error) {
        console.error('删除任务失败:', error);
        showToast('删除失败', 'error');
      } finally {
        setTaskToDelete(null);
      }
    }
  };

  if (!isOpen) {
    return (
      <aside className="w-full h-full flex flex-col items-center bg-white py-4 gap-3 overflow-y-auto custom-scrollbar">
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
              handleDirectRun(tool);
            }}
            className={`w-12 h-12 flex-shrink-0 rounded-[22px] flex items-center justify-center shadow-md border transition-all ${
              isEnabled && !hasFailedSource
                ? `${tool.color} hover:scale-110 active:scale-90 ${tool.glow}` 
                : 'bg-gray-100 text-gray-300 opacity-50 cursor-not-allowed border-gray-200'
            }`}
            title={tool.title}
            disabled={!isEnabled || hasFailedSource}
          >
            <tool.icon className={`w-5 h-5 ${isEnabled && !hasFailedSource ? '' : 'text-gray-300'}`} />
          </button>
        ))}
        
        <div className="flex-1 min-h-[20px]" />
      </aside>
    );
  }

  return (
    <aside className="w-full h-full flex flex-col bg-white shrink-0 overflow-hidden relative">
      {editingTask && (
        <StudioEditorModal 
          task={editingTask} 
          onClose={() => { setEditingTask(null); setIsEditMode(false); }} 
          onGenerate={handleGenerateFromEditor}
          isEditMode={isEditMode}
          onSave={handleSaveConfig}
        />
      )}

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
        <div className="grid grid-cols-2 gap-4">
          {tools.map((tool, i) => (
            <div key={i} className="relative group">
              <div 
                onClick={() => handleDirectRun(tool)} 
                className={`w-full p-6 rounded-[32px] flex flex-col items-start gap-5 transition-all text-left border-2 backdrop-blur-md active:scale-[0.98] shadow-lg cursor-pointer ${
                  isEnabled && !hasFailedSource
                    ? `${tool.color} hover:${tool.glow} hover:border-white/50` 
                    : 'bg-gray-50 text-gray-300 opacity-60 cursor-not-allowed border-gray-100'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm backdrop-blur-sm ${
                    isEnabled && !hasFailedSource ? 'bg-white/50' : 'bg-gray-100'
                  }`}>
                    <tool.icon className={`w-6 h-6 ${isEnabled && !hasFailedSource ? '' : 'text-gray-300'}`} />
                  </div>
                  {tool.pencil && isEnabled && !hasFailedSource && (
                    <button 
                      onClick={(e) => handleOpenEditor(e, tool)}
                      className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center opacity-40 group-hover:opacity-100 transition-all"
                      title="编辑配置"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-base font-black tracking-tight ${isEnabled && !hasFailedSource ? '' : 'text-gray-400'}`}>
                    {tool.title}
                  </span>
                  {tool.beta && (
                    <span className={`px-2 py-0.5 text-[9px] rounded-lg uppercase font-black ${
                      isEnabled && !hasFailedSource ? 'bg-black text-white' : 'bg-gray-200 text-gray-400'
                    }`}>
                      Beta
                    </span>
                  )}
                </div>
                <div className={`absolute inset-0 rounded-[32px] opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none ${
                  isEnabled && !hasFailedSource ? tool.glow : ''
                }`} />
              </div>
            </div>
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
                 <div 
                   key={task.id} 
                   className={`bg-white rounded-[22px] border p-4 shadow-sm animate-in slide-in-from-bottom-2 duration-300 group hover:border-blue-100 transition-all ${
                     newTaskId === task.id 
                       ? 'border-blue-400 ring-2 ring-blue-200 ring-offset-1 animate-pulse' 
                       : 'border-gray-100'
                   }`}
                 >
                   {task.status === 'pending' ? (
                     <div className="flex items-center gap-4">
                       <div className="relative w-10 h-10 shrink-0">
                         <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                           <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                           </svg>
                         </div>
                       </div>
                       <div>
                         <h4 className="text-[15px] font-black text-gray-800">{task.title}</h4>
                         <p className="text-[12px] text-gray-400 font-bold">等待处理...</p>
                       </div>
                     </div>
                   ) : task.status === 'processing' ? (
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
                         <p className="text-[12px] text-blue-500 font-bold">Gemini 正在分析...</p>
                       </div>
                     </div>
                   ) : task.status === 'failure' ? (
                     <div className="space-y-4">
                       <div className="flex items-start justify-between">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                             <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                             </svg>
                           </div>
                           <div>
                             <h4 className="text-[15px] font-black text-gray-800">{task.title}</h4>
                             <p className="text-[12px] text-red-500 font-black">处理失败 • {task.timestamp}</p>
                           </div>
                         </div>
                         <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={(e) => { e.stopPropagation(); setEditingTask(task); }} 
                             className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                             title="查看失败原因"
                           >
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                             </svg>
                           </button>
                           <button onClick={() => setTaskToDelete(task)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="删除">
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                           </button>
                         </div>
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
                         <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={(e) => { e.stopPropagation(); setEditingTask(task); }} 
                             className="p-2 text-gray-300 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                             title="查看详情"
                           >
                             <Eye className="w-4 h-4" />
                           </button>
                           {task.filePath && (
                             <button 
                               onClick={async (e) => {
                                 e.stopPropagation();
                                 try {
                                   const response = await fetch(task.filePath!);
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
                               }} 
                               className="p-2 text-gray-300 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                               title="下载文件"
                             >
                               <Download className="w-4 h-4" />
                             </button>
                           )}
                           <button onClick={() => setTaskToDelete(task)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="删除">
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                           </button>
                         </div>
                       </div>
                       
                       {task.type === '音频概览' && task.filePath && (
                         <div className="bg-[#f8f9fa] rounded-2xl p-4 flex items-center gap-4">
                           <button 
                             onClick={() => handlePlayAudio(task)}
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
                               <div 
                                 className="h-full bg-blue-500 transition-all duration-300" 
                                 style={{ width: isPlaying === task.id && audioDuration > 0 ? `${(currentTime / audioDuration) * 100}%` : '0%' }}
                               />
                             </div>
                             <div className="flex justify-between text-[11px] font-black text-gray-400">
                               <span>{isPlaying === task.id ? formatTime(currentTime) : '00:00'}</span>
                               <span>{formatTime(task.duration || (isPlaying === task.id ? audioDuration : 0))}</span>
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
        ) : hasFailedSource ? (
          <div className="p-4 rounded-2xl border bg-red-50 border-red-100 flex items-center gap-4">
             <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
               <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
             </div>
             <div>
               <h4 className="text-[13px] font-bold text-red-600">解析失败</h4>
               <p className="text-[11px] text-red-400 font-medium">请删除失败的来源后重试</p>
             </div>
          </div>
        ) : tasks.length > 0 && (tasks[0].status === 'pending' || tasks[0].status === 'processing') ? (
           <div className="p-4 rounded-2xl border bg-[#f8fafd] border-blue-50 flex items-center gap-4 animate-in fade-in duration-300">
             <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
             <div>
               <h4 className="text-[13px] font-black text-gray-800">{tasks[0].title}</h4>
               <p className="text-[11px] text-blue-500 font-bold">{tasks[0].status === 'pending' ? '等待处理...' : '正在为您生成见解...'}</p>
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
