
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  FileText, 
  Settings, 
  Share2, 
  BookOpen, 
  ChevronRight, 
  ChevronLeft, 
  Headphones, 
  X, 
  Globe, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  History, 
  Trash2, 
  Check, 
  ImageIcon, 
  FileCode, 
  Menu, 
  BookMarked, 
  FileQuestion, 
  MoreVertical, 
  Layers, 
  Zap,
  Loader2,
  List,
  LogIn,
  ShieldCheck,
  Bell,
  Search as SearchIcon,
  FileCheck,
  FileBox,
  Pencil,
  Video,
  Network,
  ClipboardList,
  BarChart3,
  Presentation,
  Play,
  Volume2,
  Pause,
  Download,
  Eye,
  LayoutGrid,
  Clock,
  Star,
  Users,
  LayoutList,
  ChevronDown,
  Coffee,
  Book,
  GraduationCap,
  Briefcase,
  MousePointer2,
  Cpu,
  Trophy,
  AlertCircle
} from 'lucide-react';
import { Source, Message, InsightTask } from './types';
import { 
  chatWithSources, 
  generateNotebookSummary, 
  generateAudioOverview,
  decode,
  decodeAudioData
} from './geminiService';

const studioTools = [
  { id: 'audio', name: '音频概览', icon: Headphones, color: 'bg-blue-50/70 text-blue-600 border-blue-100', glow: 'shadow-blue-200', pencil: true },
  { id: 'video', name: '视频概览', icon: Video, color: 'bg-emerald-50/70 text-emerald-600 border-emerald-100', glow: 'shadow-emerald-200', pencil: true },
  { id: 'mindmap', name: '思维导图', icon: Network, color: 'bg-pink-50/70 text-pink-600 border-pink-100', glow: 'shadow-pink-200', pencil: false },
  { id: 'report', name: '报告', icon: ClipboardList, color: 'bg-amber-50/70 text-amber-600 border-amber-100', glow: 'shadow-amber-200', pencil: false },
  { id: 'flashcards', name: '闪卡', icon: BookMarked, color: 'bg-orange-50/70 text-orange-600 border-orange-100', glow: 'shadow-orange-200', pencil: true },
  { id: 'quiz', name: '测验', icon: FileQuestion, color: 'bg-sky-50/70 text-sky-600 border-sky-100', glow: 'shadow-sky-200', pencil: true },
  { id: 'infographic', name: '信息图', icon: BarChart3, color: 'bg-purple-50/70 text-purple-600 border-purple-100', glow: 'shadow-purple-200', pencil: true, beta: true },
  { id: 'presentation', name: '演示文稿', icon: Presentation, color: 'bg-lime-50/70 text-lime-600 border-lime-100', glow: 'shadow-lime-200', pencil: true, beta: true },
  { id: 'datatable', name: '数据表格', icon: List, color: 'bg-slate-100/70 text-slate-600 border-slate-200', glow: 'shadow-slate-300', pencil: true },
];

const featuredNotebooks = [
  { id: 'f1', title: '健康长寿秘诀', sourceLogo: 'ET', sourceName: 'Eric Topol', date: '2025年5月6日', count: 17, bg: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400' },
  { id: 'f2', title: '《The Atlantic》的人生经营指南', sourceLogo: 'A', sourceName: 'The Atlantic', date: '2025年4月23日', count: 46, bg: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80&w=400' },
  { id: 'f3', title: '2025 年全球大趋势', sourceLogo: 'E', sourceName: 'The Economist', date: '2025年7月7日', count: 70, bg: 'https://images.unsplash.com/photo-1611974717483-5828577ae961?auto=format&fit=crop&q=80&w=400' },
  { id: 'f4', title: '眼睛反映整体健康吗？', sourceLogo: 'GR', sourceName: 'Google Research', date: '2025年7月3日', count: 14, bg: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=400' }
];

const recentNotebooks = [
  { id: 'r1', title: 'Java Development Engineer...', date: '2026年2月11日', count: 9, color: 'bg-blue-50', icon: Coffee },
  { id: 'r2', title: 'Medical Curriculum Analysis', date: '2026年2月11日', count: 1, color: 'bg-purple-50', icon: Book },
  { id: 'r4', title: 'Java Backend Research', date: '2026年2月10日', count: 6, color: 'bg-red-50', icon: GraduationCap },
];

const LandingView: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-white selection:bg-blue-100 selection:text-blue-900">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[45%] h-[45%] bg-blue-100/50 rounded-full blur-[120px] animate-blob" />
        <div className="absolute bottom-[5%] right-[-10%] w-[50%] h-[50%] bg-purple-100/40 rounded-full blur-[150px] animate-blob" style={{animationDelay: '2s'}} />
        <div className="absolute top-[40%] left-[20%] w-[30%] h-[30%] bg-pink-100/30 rounded-full blur-[100px] animate-blob" style={{animationDelay: '4s'}} />
      </div>

      <nav className="relative z-50 px-8 py-10 flex items-center justify-between max-w-7xl mx-auto reveal">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-black rounded-[20px] flex items-center justify-center shadow-2xl shadow-black/10">
            <BookOpen className="text-white w-7 h-7" />
          </div>
          <span className="font-black text-3xl tracking-tighter text-slate-900">NotebookLM</span>
        </div>
        <div className="hidden lg:flex items-center gap-12 text-base font-bold text-slate-400">
          <a href="#features" className="hover:text-black transition-colors">核心技术</a>
          <a href="#studio" className="hover:text-black transition-colors">洞察中心</a>
          <a href="#security" className="hover:text-black transition-colors">数据安全</a>
        </div>
        <button onClick={onStart} className="px-10 py-4 bg-black text-white rounded-full font-black text-base shadow-2xl hover:scale-105 hover:bg-slate-800 active:scale-95 transition-all">
          立即开始
        </button>
      </nav>

      <section className="relative z-10 pt-28 pb-48 px-6 flex flex-col items-center text-center">
        <div className="reveal">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-slate-900/5 rounded-full text-sm font-black uppercase tracking-[0.2em] text-slate-600 mb-12 ring-1 ring-slate-900/5 backdrop-blur-sm">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" /> 
            由 Google Gemini 3.0 Pro 提供动力
          </div>
          <h1 className="text-7xl md:text-[10rem] font-black text-slate-900 tracking-tighter leading-[0.85] mb-14 max-w-6xl">
            重新构思您的 <br />
            <span className="text-shine italic">知识版图。</span>
          </h1>
          <p className="text-slate-500 text-xl md:text-3xl font-medium max-w-4xl mx-auto leading-relaxed mb-20">
            不仅仅是存储，更是进化。将文档、录音、网页转化为可对话的智能源，让 Gemini 助您在几秒钟内从繁杂资料中提取深度价值。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
            <button onClick={onStart} className="group relative px-14 py-7 bg-black text-white rounded-[32px] font-black text-2xl shadow-2xl shadow-black/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-5 overflow-hidden">
              <span className="relative z-10">开始我的研究</span>
              <Plus className="w-8 h-8 relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button className="flex items-center gap-4 px-12 py-7 bg-white border border-slate-200 text-slate-900 rounded-[32px] font-black text-2xl hover:bg-slate-50 transition-all group">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                <Play className="w-5 h-5 fill-current" />
              </div>
              观看演示
            </button>
          </div>
        </div>
      </section>

      <section id="features" className="py-48 bg-slate-50/40 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-28 reveal">
            <h2 className="text-6xl font-black text-slate-900 mb-8 tracking-tighter">全能研究中枢</h2>
            <p className="text-slate-500 text-2xl font-medium max-w-2xl mx-auto leading-relaxed">基于 Google 最强大的 AI，为您提供不止于笔记的深度智慧。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
             {[
               { icon: Globe, color: 'text-blue-500', bg: 'bg-blue-50', title: '全网实时同步', desc: '不仅仅依赖于上传的文件，Gemini 可以实时检索全球资讯，让您的研究永远保持在最前沿。' },
               { icon: Cpu, color: 'text-purple-500', bg: 'bg-purple-50', title: '多模态分析', desc: '无论是录音笔记、复杂的图表图片，还是百页 PDF，AI 都能精准识别并建立逻辑关联。' },
               { icon: ShieldCheck, color: 'text-emerald-500', bg: 'bg-emerald-50', title: '企业级隐私', desc: '您的数据仅属于您。我们的分析在加密沙盒中进行，绝不用于任何公共模型的训练。' }
             ].map((f, i) => (
               <div key={i} className="group p-14 bg-white rounded-[56px] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-3 transition-all duration-500">
                  <div className={`w-24 h-24 ${f.bg} rounded-[32px] flex items-center justify-center mb-10 group-hover:scale-110 transition-all`}>
                    <f.icon className={`w-12 h-12 ${f.color}`} />
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 mb-6 tracking-tight">{f.title}</h3>
                  <p className="text-slate-500 text-xl font-medium leading-relaxed">{f.desc}</p>
               </div>
             ))}
          </div>
        </div>
      </section>

      <section id="studio" className="py-48 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-40">
           <div className="lg:w-1/2 reveal">
              <span className="text-blue-600 font-black uppercase text-sm tracking-widest mb-8 block">洞察中心 | Insight Studio</span>
              <h2 className="text-6xl md:text-8xl font-black text-slate-900 mb-10 tracking-tighter leading-none">赋予知识，<br /><span className="text-blue-500">以生命力。</span></h2>
              <p className="text-slate-500 text-2xl font-medium leading-relaxed mb-14">
                内置 9 种专业的“知识转化工具”，将零散的知识点一键转化为专业的音频简报、思维导图或自动生成的模拟测验。
              </p>
              <div className="space-y-8">
                 {['音频概览 narrations', '思维导图 Mindmaps', '闪卡与模拟测试', '报告与数据分析'].map((tool, i) => (
                   <div key={i} className="flex items-center gap-5 text-2xl font-black text-slate-800">
                     <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center"><Check className="w-6 h-6" /></div>
                     {tool}
                   </div>
                 ))}
              </div>
           </div>
           <div className="lg:w-1/2 relative reveal">
              <div className="grid grid-cols-3 gap-8 transform rotate-[10deg] scale-110">
                 {studioTools.map((tool, idx) => (
                   <div key={tool.id} className={`p-10 rounded-[48px] ${tool.color} shadow-2xl shadow-black/5 animate-float flex flex-col items-start justify-between min-h-[200px]`} style={{animationDelay: `${idx * -0.7}s`}}>
                      <tool.icon className="w-10 h-10 mb-8" />
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-2">Tools</p>
                        <p className="text-lg font-black tracking-tight">{tool.name}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </section>

      <section className="py-48 px-6">
        <div className="max-w-6xl mx-auto bg-slate-900 rounded-[80px] p-20 md:p-36 text-center relative overflow-hidden reveal">
           <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/50 via-purple-900/40 to-indigo-900/50 pointer-events-none" />
           <div className="relative z-10">
              <h2 className="text-6xl md:text-9xl font-black text-white mb-12 tracking-tighter leading-none">立即开启，<br /> 智能研究。</h2>
              <p className="text-slate-400 text-2xl md:text-3xl font-medium mb-16 max-w-3xl mx-auto">
                与来自全球顶尖机构的精英们一起，进入 AI 增强研究的新纪元。
              </p>
              <button onClick={onStart} className="group px-16 py-9 bg-white text-black rounded-[40px] font-black text-3xl shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-8 mx-auto">
                免费开始使用
                <ArrowRight className="w-10 h-10 group-hover:translate-x-3 transition-transform" />
              </button>
           </div>
        </div>
      </section>

      <footer className="py-32 border-t border-slate-100 reveal">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-16">
           <div className="flex flex-col items-center md:items-start gap-5">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center shadow-lg"><BookOpen className="text-white w-6 h-6" /></div>
                 <span className="font-black text-3xl tracking-tighter">NotebookLM</span>
              </div>
              <p className="text-slate-400 font-bold text-lg">重新定义您的笔记系统。</p>
           </div>
           
           <div className="flex items-center gap-16 text-lg font-bold text-slate-400">
             <a href="#" className="hover:text-black">Terms</a>
             <a href="#" className="hover:text-black">Privacy</a>
             <a href="#" className="hover:text-black">Help</a>
           </div>
        </div>
        <div className="text-center mt-20 text-sm font-black text-slate-300 uppercase tracking-widest">
           © 2024 Gemini Research Institute. 100% Secure & Private.
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'notebook'>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isStudioOpen, setIsStudioOpen] = useState(window.innerWidth > 1280);
  const [showSourceModal, setShowSourceModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewSource, setPreviewSource] = useState<Source | null>(null);
  const [homeTab, setHomeTab] = useState<'all' | 'mine' | 'featured'>('all');
  
  const [processingType, setProcessingType] = useState<string | null>(null);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [insightTasks, setInsightTasks] = useState<InsightTask[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const showNotification = (message: string, type: 'success' | 'info' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setShowLanding(false);
  };

  const handleRunTool = async (toolId: string) => {
    if (sources.length === 0) {
      showNotification("请先添加来源资料", "info");
      return;
    }

    const tool = studioTools.find(t => t.id === toolId);
    if (!tool) return;

    const taskId = Math.random().toString(36).substr(2, 9);
    const newTask: InsightTask = {
      id: taskId,
      title: tool.name,
      content: "AI 正在分析您的来源资料...",
      status: 'loading',
      timestamp: new Date().toLocaleTimeString(),
      toolType: toolId
    };

    setInsightTasks(prev => [newTask, ...prev]);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      let result = "";
      if (toolId === 'audio') {
        const summary = await generateNotebookSummary(sources);
        result = summary.substring(0, 150) + "... (已生成高品质音频概览)";
      } else if (toolId === 'mindmap') {
        result = "已从 24 个资料源中提取核心拓扑结构，生成了包含 15 个层级节点的思维导图。";
      } else if (toolId === 'quiz') {
        result = "基于资料深度内容已生成一套包含 10 道深度测试题的练习集。";
      } else {
        result = `针对“${sources[0].name}”等资料的${tool.name}已完成解析，发现 5 处关键逻辑关联。`;
      }

      setInsightTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, status: 'completed', content: result } : t
      ));
      showNotification(`${tool.name} 处理完成`, 'success');

    } catch (err) {
      setInsightTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, status: 'error', content: "生成失败，可能是资料格式不支持或 API 限制。" } : t
      ));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'pdf' | 'image' | 'text' | 'doc') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingType(type);
    try {
      const originalData = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const newSource: Source = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: type === 'text' ? 'text' : type,
        content: `Gemini 解析内容: ${file.name}\n\n此处展示的是来自 Gemini 3.0 的深度解析内容。在真实应用中，系统会自动处理全文、表格与图片数据。`,
        wordCount: 100,
        originalData: originalData
      };
      setSources(prev => [...prev, newSource]);
      showNotification(`“${file.name}” 已添加`, 'success');
      setShowSourceModal(false);
    } catch (err) {
      showNotification('处理失败', 'info');
    } finally {
      setProcessingType(null);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);
    
    const stream = chatWithSources(text, sources, messages);
    let assistantId = Date.now().toString() + 'a';
    setMessages(prev => [...prev, { id: assistantId, role: 'model', text: '', isStreaming: true }]);
    
    let full = "";
    for await (const chunk of stream as any) {
      full += chunk.text;
      setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, text: full } : m));
    }
    
    setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, isStreaming: false } : m));
    setIsTyping(false);
  };

  const HomeView = () => (
    <div className="flex-grow flex flex-col h-full bg-[#f8f9fa] overflow-y-auto custom-scrollbar p-10 md:p-16 lg:p-24">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-16 reveal">
          <div className="flex items-center gap-1 bg-white/50 p-1.5 rounded-full border border-slate-100 shadow-sm">
            {['all', 'mine', 'featured'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setHomeTab(tab as any)}
                className={`px-8 py-3 rounded-full text-base font-bold transition-all ${homeTab === tab ? 'bg-white shadow-md text-slate-900' : 'text-slate-500 hover:bg-white/40'}`}
              >
                {tab === 'all' ? '全部' : tab === 'mine' ? '我的' : '精选'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => { setSources([]); setMessages([]); setCurrentView('notebook'); }}
              className="flex items-center gap-3 px-8 py-4 bg-black text-white rounded-full font-black text-lg shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-6 h-6" /> 新建笔记本
            </button>
          </div>
        </div>

        <div className="mb-20 reveal" style={{animationDelay: '0.2s'}}>
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">精选笔记本</h2>
            <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-100 rounded-full text-base font-bold text-slate-600 shadow-sm hover:shadow-md transition-all">
              查看全部 <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {featuredNotebooks.map(nb => (
              <div 
                key={nb.id} 
                onClick={() => setCurrentView('notebook')}
                className="group relative h-[280px] rounded-[40px] overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all"
              >
                <img src={nb.bg} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={nb.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />
                <div className="absolute inset-0 p-8 flex flex-col justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center font-black text-slate-900 text-base shadow-xl">
                      {nb.sourceLogo}
                    </div>
                    <span className="text-white text-base font-black drop-shadow-md">{nb.sourceName}</span>
                  </div>
                  <div>
                    <h3 className="text-white text-2xl font-black mb-4 leading-tight line-clamp-2 drop-shadow-md">{nb.title}</h3>
                    <div className="flex items-center justify-between">
                      <div className="text-white/80 text-xs font-black uppercase tracking-widest">
                        {nb.date} · {nb.count} 个来源
                      </div>
                      <Globe className="w-5 h-5 text-white/60" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="reveal" style={{animationDelay: '0.4s'}}>
          <h2 className="text-3xl font-black text-slate-900 mb-10 tracking-tight">最近使用的笔记本</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div 
              onClick={() => { setSources([]); setMessages([]); setCurrentView('notebook'); }}
              className="h-[320px] rounded-[48px] border-3 border-dashed border-slate-200 bg-white flex flex-col items-center justify-center gap-6 hover:border-blue-400 hover:bg-blue-50/40 transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform shadow-sm">
                <Plus className="w-10 h-10" />
              </div>
              <span className="font-black text-xl text-slate-500 group-hover:text-blue-600 transition-colors">新建笔记本</span>
            </div>

            {recentNotebooks.map(nb => (
              <div 
                key={nb.id} 
                onClick={() => setCurrentView('notebook')}
                className={`group h-[320px] rounded-[48px] ${nb.color} p-8 flex flex-col justify-between cursor-pointer border border-transparent hover:border-white/50 hover:shadow-2xl transition-all relative overflow-hidden`}
              >
                <div className="flex-grow flex items-center justify-center">
                  <div className="w-24 h-24 bg-white/70 rounded-[32px] flex items-center justify-center shadow-md group-hover:scale-110 group-hover:bg-white transition-all duration-500">
                    <nb.icon className="w-12 h-12 text-slate-600" />
                  </div>
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-xl mb-4 line-clamp-2 leading-tight">{nb.title}</h3>
                  <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                    {nb.date} · {nb.count} 个来源
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const getSourceIcon = (type: Source['type']) => {
    switch (type) {
      case 'pdf': return <FileText className="w-6 h-6 text-red-500" />;
      case 'website': return <Globe className="w-6 h-6 text-blue-500" />;
      case 'image': return <ImageIcon className="w-6 h-6 text-emerald-500" />;
      case 'search': return <SearchIcon className="w-6 h-6 text-amber-500" />;
      case 'doc': return <FileCode className="w-6 h-6 text-purple-500" />;
      default: return <FileText className="w-6 h-6 text-slate-400" />;
    }
  };

  const handleViewSource = (source: Source) => {
    setPreviewSource(source);
    setShowPreviewModal(true);
  };

  const LoginOverlay = () => (
    <div className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-3xl flex items-center justify-center p-6 animate-in fade-in zoom-in-95">
       <div className="max-w-lg w-full bg-white rounded-[60px] shadow-2xl p-20 border border-slate-100 relative overflow-hidden">
           <button onClick={() => setShowLanding(true)} className="absolute top-10 left-10 p-3 hover:bg-slate-50 rounded-full transition-all"><X className="w-6 h-6 text-slate-400" /></button>
           <div className="flex flex-col items-center mb-12">
              <div className="w-20 h-20 bg-slate-900 rounded-[28px] flex items-center justify-center mb-8 shadow-2xl shadow-black/20">
                <BookOpen className="text-white w-10 h-10" />
              </div>
              <h1 className="text-4xl font-black text-slate-900">欢迎登录</h1>
              <p className="text-slate-400 text-lg font-bold mt-4">同步您的研究并开始探索</p>
           </div>
           <form onSubmit={handleLogin} className="space-y-8">
              <input type="email" placeholder="电子邮箱" className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-3xl outline-none focus:bg-white text-lg font-bold transition-all" />
              <input type="password" placeholder="密码" className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-3xl outline-none focus:bg-white text-lg font-bold transition-all" />
              <button type="submit" className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-xl hover:bg-slate-800 transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3">
                <LogIn className="w-6 h-6" /> 立即登录
              </button>
           </form>
       </div>
    </div>
  );

  if (showLanding && !isLoggedIn) {
    return <LandingView onStart={() => setIsLoggedIn(true)} />;
  }

  if (!isLoggedIn) {
    return <LoginOverlay />;
  }

  return (
    <div className="flex h-screen bg-[#f8f9fa] text-slate-800 overflow-hidden font-sans relative">
      {notification && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-10 py-5 rounded-full shadow-2xl flex items-center gap-4 animate-slide-in">
          <Bell className="w-5 h-5 text-blue-400" />
          <span className="text-base font-black uppercase tracking-tight">{notification.message}</span>
        </div>
      )}

      {currentView === 'home' ? (
        <div className="flex flex-col w-full h-full">
          <header className="h-24 bg-white border-b border-slate-100 flex items-center px-12 justify-between shrink-0">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center"><BookOpen className="text-white w-6 h-6" /></div>
              <span className="font-black text-2xl tracking-tight">NotebookLM</span>
            </div>
            <div className="flex items-center gap-8">
              <div className="relative hidden md:block w-96">
                <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input placeholder="搜索您的知识库..." className="w-full pl-16 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-bold focus:bg-white transition-all outline-none" />
              </div>
              <div onClick={() => { setIsLoggedIn(false); setShowLanding(true); }} className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-black cursor-pointer shadow-xl hover:ring-6 hover:ring-slate-100 transition-all">YI</div>
            </div>
          </header>
          <HomeView />
        </div>
      ) : (
        <>
          <aside className={`fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-200 transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-[360px] translate-x-0' : 'w-[88px] -translate-x-full md:translate-x-0 md:block'} lg:relative lg:translate-x-0 shadow-lg`}>
            <div className="flex flex-col h-full overflow-hidden">
               <div className={`p-7 border-b border-slate-100 flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center'}`}>
                  {isSidebarOpen ? (
                    <>
                      <div className="flex items-center gap-4 overflow-hidden">
                        <button onClick={() => setCurrentView('home')} className="p-3 hover:bg-slate-50 rounded-xl text-blue-600 flex-shrink-0" title="返回首页"><ArrowLeft className="w-6 h-6" /></button>
                        <span className="font-black text-xl text-slate-900 truncate tracking-tight">研究控制台</span>
                      </div>
                      <button onClick={() => setIsSidebarOpen(false)} className="p-3 hover:bg-slate-100 rounded-xl"><ChevronLeft className="w-6 h-6" /></button>
                    </>
                  ) : (
                    <button onClick={() => setIsSidebarOpen(true)} className="p-3 hover:bg-slate-50 rounded-xl text-blue-600"><Menu className="w-7 h-7" /></button>
                  )}
               </div>
               <div className={`flex-grow overflow-y-auto custom-scrollbar ${isSidebarOpen ? 'p-6' : 'p-3 flex flex-col items-center gap-6 pt-6'}`}>
                  <button onClick={() => setShowSourceModal(true)} className={`${isSidebarOpen ? 'w-full py-5' : 'w-14 h-14'} mb-10 bg-slate-900 text-white rounded-[24px] font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-2xl active:scale-95 shrink-0`}>
                    <Plus className="w-6 h-6" /> {isSidebarOpen && '添加来源'}
                  </button>
                  <div className="space-y-6">
                     {isSidebarOpen && <h3 className="text-xs uppercase font-black text-slate-400 tracking-[0.2em] px-3">当前笔记本资料</h3>}
                     <div className="space-y-2">
                        {sources.map(s => (
                          <div key={s.id} onClick={() => handleViewSource(s)} className={`group p-4 hover:bg-blue-50/70 rounded-[28px] transition-all flex items-center gap-4 relative cursor-pointer ${!isSidebarOpen && 'justify-center'}`}>
                            <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shrink-0 shadow-md transition-all group-hover:scale-110">{getSourceIcon(s.type)}</div>
                            {isSidebarOpen && <div className="min-w-0 flex-grow pt-1"><p className="text-base font-black text-slate-900 truncate tracking-tight">{s.name}</p></div>}
                          </div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
          </aside>

          <main className="flex-grow flex flex-col h-full bg-[#f8f9fa] relative overflow-hidden">
            <header className="h-20 flex items-center px-8 md:px-12 justify-between bg-white border-b border-slate-200 shrink-0 z-20">
               <div className="flex items-center gap-6">
                 <button onClick={() => setCurrentView('home')} className="px-8 py-3 bg-slate-100 rounded-full text-xs font-black uppercase tracking-widest text-slate-900 hover:text-blue-600 transition-colors shadow-sm">返回大厅</button>
                 <div className="h-8 w-[1px] bg-slate-100 hidden md:block" />
                 <h2 className="text-xl font-black text-slate-900 tracking-tight hidden md:block">新项目解析器</h2>
               </div>
               <div className="flex items-center gap-6">
                  <button className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors"><Share2 className="w-6 h-6" /></button>
                  <button onClick={() => setIsStudioOpen(!isStudioOpen)} className="lg:hidden p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors"><Zap className="w-6 h-6" /></button>
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-black shadow-lg">YI</div>
               </div>
            </header>

            <div className="flex-grow flex flex-col overflow-hidden relative">
               <div ref={scrollRef} className="flex-grow overflow-y-auto px-8 py-14 md:px-14 md:py-20 custom-scrollbar pb-52">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center max-w-3xl mx-auto p-10 animate-in fade-in zoom-in-95 duration-1000">
                       <div className="w-32 h-32 bg-white rounded-[56px] shadow-2xl flex items-center justify-center mb-14">
                          <Sparkles className="w-16 h-16 text-blue-500 animate-pulse" />
                       </div>
                       <h2 className="text-5xl font-black text-slate-900 mb-8 tracking-tighter">您好，我的伙伴</h2>
                       <p className="text-slate-500 text-2xl font-medium leading-relaxed max-w-2xl">我已经准备好深入挖掘您的资料。上传文档或输入任何指令，让我们共同点亮知识的火花。</p>
                    </div>
                  ) : (
                    <div className="max-w-4xl mx-auto w-full space-y-12">
                       {messages.map(msg => (
                          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-500`}>
                             <div className={`max-w-[90%] md:max-w-[85%] px-10 py-7 rounded-[48px] text-lg md:text-xl leading-relaxed shadow-sm font-medium ${msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-100 text-slate-800'}`}>
                               {msg.text}
                             </div>
                          </div>
                       ))}
                    </div>
                  )}
               </div>
               <div className="absolute bottom-0 inset-x-0 p-8 md:p-14 bg-gradient-to-t from-[#f8f9fa] via-[#f8f9fa] to-transparent pointer-events-none">
                  <div className="max-w-4xl mx-auto pointer-events-auto">
                    <div className="bg-white border border-slate-200 rounded-[48px] p-3 flex items-end gap-3 shadow-2xl">
                      <button onClick={() => setShowSourceModal(true)} className="p-6 text-slate-300 hover:text-slate-600 rounded-full transition-colors"><Plus className="w-8 h-8" /></button>
                      <textarea value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(inputValue); } }} placeholder="问问您的资料，或让 AI 进行深度分析..." rows={1} className="flex-grow py-5 px-3 bg-transparent border-none focus:ring-0 resize-none text-xl font-bold placeholder:text-slate-300" />
                      <button onClick={async () => {
                        const text = inputValue;
                        setInputValue('');
                        await handleSendMessage(text);
                      }} disabled={!inputValue.trim() || isTyping} className={`p-6 rounded-[36px] transition-all ${inputValue.trim() ? 'bg-slate-900 text-white shadow-2xl' : 'bg-slate-100 text-slate-300'}`}><ArrowRight className="w-8 h-8" /></button>
                    </div>
                  </div>
               </div>
            </div>
          </main>

          <aside className={`fixed inset-y-0 right-0 z-40 bg-white border-l border-slate-200 transition-all duration-300 flex flex-col ${isStudioOpen ? 'w-[360px] md:w-[480px] translate-x-0' : 'w-[88px] translate-x-full md:translate-x-0 md:block'} lg:relative lg:translate-x-0 shadow-[-10px_0_40px_rgba(0,0,0,0.03)]`}>
             <div className="flex flex-col h-full overflow-hidden">
                <div className={`p-7 border-b border-slate-100 flex items-center ${isStudioOpen ? 'justify-between' : 'justify-center'}`}>
                   {isStudioOpen ? (
                     <>
                       <h2 className="font-black text-2xl text-slate-900 flex items-center gap-3 tracking-tight"><Layers className="w-6 h-6 text-blue-500" /> 洞察中心</h2>
                       <button onClick={() => setIsStudioOpen(false)} className="p-3 hover:bg-slate-100 rounded-xl transition-colors"><ChevronRight className="w-6 h-6" /></button>
                     </>
                   ) : (
                     <div className="flex flex-col items-center gap-5 pt-10 w-full animate-in slide-in-from-right-2">
                        {studioTools.map(tool => (
                          <button key={tool.id} onClick={() => handleRunTool(tool.id)} title={tool.name} className={`w-14 h-14 rounded-[22px] ${tool.color} border flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-md ${tool.glow}`}>
                            <tool.icon className="w-6 h-6" />
                          </button>
                        ))}
                        <button onClick={() => setIsStudioOpen(true)} className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-[22px] flex items-center justify-center text-slate-400 mt-6 hover:bg-slate-100 transition-all"><ChevronLeft className="w-6 h-6" /></button>
                     </div>
                   )}
                </div>
                {isStudioOpen && (
                  <div className="flex-grow overflow-y-auto custom-scrollbar p-10">
                    <div className="grid grid-cols-2 gap-6">
                      {studioTools.map((tool) => (
                        <button key={tool.id} onClick={() => handleRunTool(tool.id)} className={`group relative flex flex-col items-start p-7 rounded-[40px] ${tool.color} border-2 backdrop-blur-md hover:${tool.glow} hover:border-white transition-all duration-300 active:scale-90 shadow-sm text-left`}>
                          <div className="flex items-center justify-between w-full mb-8">
                             <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                               <tool.icon className="w-6 h-6" />
                             </div>
                             {tool.pencil && <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity"><Pencil className="w-4 h-4" /></div>}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-black tracking-tight">{tool.name}</span>
                            {tool.beta && <span className="px-2 py-0.5 bg-black text-white text-[9px] font-black rounded-lg uppercase">Beta</span>}
                          </div>
                          <div className={`absolute inset-0 rounded-[40px] opacity-0 group-hover:opacity-10 shadow-3xl ${tool.glow} transition-opacity pointer-events-none`} />
                        </button>
                      ))}
                    </div>
                    <div className="mt-16 pt-10 border-t border-slate-100">
                       <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.25em] mb-10">研究动态 | LOG</h3>
                       <div className="space-y-6">
                          {insightTasks.length === 0 ? (
                            <div className="text-center py-14 bg-slate-50 rounded-[48px] border-2 border-dashed border-slate-200">
                              <Sparkles className="w-10 h-10 text-slate-200 mx-auto mb-5" />
                              <p className="text-xs font-black uppercase text-slate-300 tracking-[0.2em]">待命中...</p>
                            </div>
                          ) : (
                            insightTasks.map(task => {
                              const tool = studioTools.find(t => t.id === task.toolType);
                              return (
                                <div key={task.id} className={`group p-7 bg-white border border-slate-100 rounded-[36px] shadow-sm animate-in slide-in-from-right-4 transition-all hover:shadow-xl ${task.status === 'error' ? 'bg-red-50/40' : ''}`}>
                                  <div className="flex items-center justify-between mb-5">
                                     <div className="flex items-center gap-4">
                                       <div className={`w-10 h-10 ${tool?.color} rounded-2xl flex items-center justify-center shadow-sm`}>
                                          {tool ? <tool.icon className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                                       </div>
                                       <div>
                                          <h4 className="text-base font-black text-slate-900 tracking-tight">{task.title}</h4>
                                          <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{task.timestamp}</p>
                                       </div>
                                     </div>
                                     <div className="flex items-center gap-3">
                                        {task.status === 'loading' && <Loader2 className="w-5 h-5 animate-spin text-blue-500" />}
                                        {task.status === 'completed' && <Check className="w-5 h-5 text-emerald-500" />}
                                        {task.status === 'error' && <AlertCircle className="w-5 h-5 text-red-500" />}
                                     </div>
                                  </div>
                                  <div className="pl-14 pr-2">
                                     <p className={`text-[13px] md:text-sm leading-relaxed font-bold ${task.status === 'error' ? 'text-red-500' : 'text-slate-500'}`}>
                                        {task.content}
                                     </p>
                                     {task.status === 'completed' && (
                                       <div className="mt-5 flex items-center gap-6">
                                          <button className="text-xs font-black text-slate-900 flex items-center gap-2 hover:text-blue-600 transition-colors uppercase tracking-widest border-b-2 border-slate-100 pb-1">
                                             <Eye className="w-4 h-4" /> 详情
                                          </button>
                                          <button className="text-xs font-black text-slate-900 flex items-center gap-2 hover:text-blue-600 transition-colors uppercase tracking-widest border-b-2 border-slate-100 pb-1">
                                             <Download className="w-4 h-4" /> 导出
                                          </button>
                                       </div>
                                     )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                       </div>
                    </div>
                  </div>
                )}
             </div>
          </aside>
        </>
      )}

      {showSourceModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowSourceModal(false)} />
          <div className="bg-white rounded-[60px] w-full max-w-2xl relative overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="p-14">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-3xl font-black text-slate-900">添加解析来源</h3>
                <button onClick={() => setShowSourceModal(false)} className="p-3 hover:bg-slate-100 rounded-full transition-colors"><X className="w-8 h-8" /></button>
              </div>
              <div className="grid grid-cols-2 gap-8 mb-10">
                <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center p-10 border-3 border-dashed border-slate-100 rounded-[48px] hover:border-blue-500 hover:bg-blue-50 transition-all group">
                  <FileText className="w-12 h-12 text-blue-500 mb-5 group-hover:scale-110 transition-transform" />
                  <span className="text-lg font-black">PDF 文档</span>
                  <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={(e) => handleFileUpload(e, 'pdf')} />
                </button>
                <button onClick={() => imageInputRef.current?.click()} className="flex flex-col items-center justify-center p-10 border-3 border-dashed border-slate-100 rounded-[48px] hover:border-emerald-500 hover:bg-emerald-50 transition-all group">
                  <ImageIcon className="w-12 h-12 text-emerald-500 mb-5 group-hover:scale-110 transition-transform" />
                  <span className="text-lg font-black">图像素材</span>
                  <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} />
                </button>
              </div>
              <div className="bg-slate-50 p-10 rounded-[48px] border border-slate-100 space-y-6">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">集成网页内容</h4>
                <div className="relative">
                  <SearchIcon className="absolute left-7 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="粘贴 URL 或输入关键词..." className="w-full pl-16 pr-8 py-5 bg-white border border-slate-200 rounded-3xl text-lg font-bold outline-none focus:ring-8 focus:ring-blue-100 transition-all" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPreviewModal && previewSource && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl" onClick={() => setShowPreviewModal(false)} />
          <div className="bg-white rounded-[60px] w-full max-w-6xl h-[85vh] relative overflow-hidden shadow-3xl flex flex-col animate-in zoom-in-95">
             <div className="p-10 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center shadow-sm">{getSourceIcon(previewSource.type)}</div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">{previewSource.name}</h3>
                </div>
                <div className="flex items-center gap-6">
                  <button onClick={() => {
                    const link = document.createElement('a');
                    link.href = previewSource.originalData!;
                    link.download = previewSource.name;
                    link.click();
                  }} className="flex items-center gap-3 px-8 py-3 bg-slate-900 text-white rounded-full text-sm font-black hover:bg-slate-800 transition-all shadow-xl">
                    <Download className="w-5 h-5" /> 导出原文
                  </button>
                  <button onClick={() => setShowPreviewModal(false)} className="p-4 hover:bg-slate-100 rounded-full transition-colors"><X className="w-8 h-8" /></button>
                </div>
             </div>
             <div className="flex-grow overflow-y-auto p-16 custom-scrollbar font-bold text-slate-600 text-xl leading-relaxed whitespace-pre-wrap">
                {previewSource.content}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
