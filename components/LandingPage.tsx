
import React, { useState } from 'react';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white selection:bg-blue-100 selection:text-blue-900 overflow-y-auto">
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes shine {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .text-shine {
          background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899, #3b82f6);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 3s linear infinite;
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
        }
        .reveal { animation: fadeInUp 0.8s ease-out forwards; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[45%] h-[45%] bg-blue-100/50 rounded-full blur-[120px] animate-blob" />
        <div className="absolute bottom-[5%] right-[-10%] w-[50%] h-[50%] bg-purple-100/40 rounded-full blur-[150px] animate-blob" style={{animationDelay: '2s'}} />
        <div className="absolute top-[40%] left-[20%] w-[30%] h-[30%] bg-pink-100/30 rounded-full blur-[100px] animate-blob" style={{animationDelay: '4s'}} />
      </div>

      <nav className="relative z-50 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 flex items-center justify-between max-w-7xl mx-auto reveal">
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-black rounded-xl sm:rounded-[18px] flex items-center justify-center shadow-xl shadow-black/10">
            <svg className="text-white w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <span className="font-black text-lg sm:text-xl lg:text-2xl tracking-tighter text-slate-900">NotebookLM</span>
        </div>
        
        <div className="hidden lg:flex items-center gap-10 text-sm font-bold text-slate-400">
          <a href="#features" className="hover:text-black transition-colors">核心技术</a>
          <a href="#studio" className="hover:text-black transition-colors">洞察中心</a>
          <a href="#security" className="hover:text-black transition-colors">数据安全</a>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={onStart} className="hidden sm:flex px-6 lg:px-8 py-2.5 lg:py-3 bg-black text-white rounded-full font-black text-xs lg:text-sm shadow-2xl hover:scale-105 hover:bg-slate-800 active:scale-95 transition-all">
            立即开始
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="lg:hidden relative z-40 px-4 pb-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 flex flex-col gap-2">
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 hover:bg-gray-50 rounded-xl font-bold text-slate-600 transition-colors">核心技术</a>
            <a href="#studio" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 hover:bg-gray-50 rounded-xl font-bold text-slate-600 transition-colors">洞察中心</a>
            <a href="#security" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 hover:bg-gray-50 rounded-xl font-bold text-slate-600 transition-colors">数据安全</a>
            <button onClick={() => { onStart(); setIsMobileMenuOpen(false); }} className="mt-2 px-4 py-3 bg-black text-white rounded-xl font-bold text-sm">
              立即开始
            </button>
          </div>
        </div>
      )}

      <section className="relative z-10 pt-8 sm:pt-16 lg:pt-24 pb-16 sm:pb-24 lg:pb-40 px-4 sm:px-6 flex flex-col items-center text-center">
        <div className="reveal w-full max-w-6xl">
          <div className="inline-flex items-center gap-2 px-3 sm:px-5 py-1.5 sm:py-2 bg-slate-900/5 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-[0.1em] sm:tracking-[0.2em] text-slate-600 mb-6 sm:mb-10 ring-1 ring-slate-900/5 backdrop-blur-sm">
            <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            由 Google Gemini 3.0 Pro 提供动力
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-9xl font-black text-slate-900 tracking-tighter leading-[0.9] sm:leading-[0.85] mb-6 sm:mb-12">
            重新构思您的 <br />
            <span className="text-shine italic">知识版图。</span>
          </h1>
          <p className="text-slate-500 text-base sm:text-lg md:text-xl lg:text-2xl font-medium max-w-3xl mx-auto leading-relaxed mb-8 sm:mb-16 px-2">
            不仅仅是存储，更是进化。将文档、录音、网页转化为可对话的智能源，让 Gemini 助您在几秒钟内从繁杂资料中提取深度价值。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-8">
            <button onClick={onStart} className="w-full sm:w-auto group relative px-8 sm:px-10 lg:px-12 py-4 sm:py-5 lg:py-6 bg-black text-white rounded-2xl sm:rounded-[28px] font-black text-base sm:text-lg lg:text-xl shadow-2xl shadow-black/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 sm:gap-4 overflow-hidden">
              <span className="relative z-10">创建您的第一个笔记本</span>
              <svg className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-5 lg:py-6 bg-white border border-slate-200 text-slate-900 rounded-2xl sm:rounded-[28px] font-black text-base sm:text-lg lg:text-xl hover:bg-slate-50 transition-all group">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-100 rounded-full flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              查看演示
            </button>
          </div>
        </div>

        <div className="relative mt-12 sm:mt-20 lg:mt-40 w-full max-w-6xl mx-auto px-4">
          <div className="animate-float">
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl sm:rounded-[50px] lg:rounded-[60px] border border-white p-2 sm:p-3 lg:p-4 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.12)] sm:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)]">
              <div className="bg-slate-50 rounded-2xl sm:rounded-[32px] lg:rounded-[44px] overflow-hidden aspect-video flex items-center justify-center">
                <img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover opacity-80 mix-blend-multiply" alt="Interface" />
              </div>
            </div>
          </div>
          
          <div className="hidden lg:block absolute -top-12 -left-20 w-72 glass-card rounded-[32px] p-6 animate-float" style={{animationDelay: '-1s'}}>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                <svg className="text-blue-600 w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <span className="font-black text-slate-900 text-sm">音频概览已就绪</span>
            </div>
            <div className="flex gap-1.5 h-6 items-center">
              {[0.3, 0.7, 0.5, 0.9, 0.4, 0.6, 0.2].map((v, i) => (
                <div key={i} className="flex-grow bg-blue-200 rounded-full" style={{height: `${v * 100}%`}} />
              ))}
            </div>
          </div>

          <div className="hidden lg:block absolute -bottom-16 -right-24 w-80 glass-card rounded-[40px] p-8 animate-float" style={{animationDelay: '-3s'}}>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <p className="font-black text-slate-900 text-sm">AI 实时推理中...</p>
            </div>
            <div className="space-y-3">
              <div className="h-2 w-full bg-slate-100 rounded-full animate-pulse" />
              <div className="h-2 w-5/6 bg-slate-100 rounded-full animate-pulse" style={{animationDelay: '0.2s'}} />
              <div className="h-2 w-3/4 bg-slate-100 rounded-full animate-pulse" style={{animationDelay: '0.4s'}} />
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-16 sm:py-24 lg:py-40 bg-slate-50/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16 lg:mb-24 reveal">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-slate-900 mb-4 sm:mb-6 lg:mb-8 tracking-tighter">为什么选择 Gemini Notebook?</h2>
            <p className="text-slate-500 text-base sm:text-lg lg:text-xl font-medium max-w-2xl mx-auto px-4">我们将 Google 最强大的语言模型深度整合进您的研究工作流中。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
            {[
              { icon: <svg className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>, bg: 'bg-blue-50', title: '全网实时连接', desc: 'Gemini 3 Pro 的实时互联网访问能力，确保您的资料永远能与最新的外部事实交叉核对。' },
              { icon: <svg className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>, bg: 'bg-purple-50', title: '跨来源关联', desc: 'AI 会自动在您上传的数百个来源之间建立联系，发现连您都未曾察觉的深度洞察。' },
              { icon: <svg className="w-8 h-8 sm:w-10 sm:h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>, bg: 'bg-amber-50', title: '专业级输出', desc: '无论是制作学术摘要、闪卡系统还是思维导图，一键即可获得可直接发表的内容。' }
            ].map((f, i) => (
              <div key={i} className="group p-6 sm:p-8 lg:p-12 bg-white rounded-3xl sm:rounded-[40px] lg:rounded-[50px] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 sm:hover:-translate-y-2 lg:hover:-translate-y-3 transition-all duration-500">
                <div className={`w-14 h-14 sm:w-16 lg:w-20 sm:h-16 lg:h-20 ${f.bg} rounded-2xl sm:rounded-[24px] lg:rounded-[28px] flex items-center justify-center mb-6 sm:mb-8 lg:mb-10 group-hover:scale-110 group-hover:rotate-6 transition-all`}>
                  {f.icon}
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 mb-3 sm:mb-4 lg:mb-6">{f.title}</h3>
                <p className="text-slate-500 text-sm sm:text-base lg:text-lg font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="studio" className="py-16 sm:py-24 lg:py-40 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-8 sm:gap-12 lg:gap-32">
          <div className="w-full lg:w-1/2 reveal">
            <span className="text-blue-600 font-black uppercase text-[10px] sm:text-xs tracking-widest mb-4 sm:mb-6 block">洞察中心 | Insight Studio</span>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-7xl font-black text-slate-900 mb-6 sm:mb-8 lg:mb-10 tracking-tighter leading-none">让知识，<br /><span className="text-blue-500">跃然纸上。</span></h2>
            <p className="text-slate-500 text-sm sm:text-base lg:text-xl font-medium leading-relaxed mb-6 sm:mb-8 lg:mb-12">
              我们在右侧面板内置了 9 种专业的"知识转化工具"。它们不仅仅是 AI 提示词，而是深度定制的分析模块，可以将任何枯燥的文档转化为生动的音频、测验或图表。
            </p>
            <div className="space-y-3 sm:space-y-4 lg:space-y-6">
              {['音频概览 Narrations', '思维导图 Mindmaps', '闪卡与模拟测试', '演示文稿自动生成'].map((tool, i) => (
                <div key={i} className="flex items-center gap-3 sm:gap-4 text-base sm:text-lg lg:text-xl font-black text-slate-800">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  {tool}
                </div>
              ))}
            </div>
          </div>
          <div className="w-full lg:w-1/2 relative reveal">
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:gap-6 transform sm:rotate-[5deg] lg:rotate-[10deg] sm:scale-105 lg:scale-110">
              {[
                { name: '音频概览', color: 'bg-blue-100', icon: '🎧' },
                { name: '视频概览', color: 'bg-emerald-100', icon: '🎥' },
                { name: '思维导图', color: 'bg-pink-100', icon: '⛶' },
                { name: '报告', color: 'bg-amber-100', icon: '📋' },
                { name: '闪卡', color: 'bg-rose-100', icon: '🎴' },
                { name: '测验', color: 'bg-sky-100', icon: '❓' },
                { name: '信息图', color: 'bg-purple-100', icon: '📊' },
                { name: '演示文稿', color: 'bg-lime-100', icon: '📺' },
                { name: '数据表格', color: 'bg-slate-100', icon: '📅' },
              ].map((tool, idx) => (
                <div key={tool.name} className={`p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl lg:rounded-[36px] ${tool.color} shadow-lg sm:shadow-xl lg:shadow-2xl shadow-black/5 animate-float flex flex-col items-start justify-between min-h-[100px] sm:min-h-[120px] lg:min-h-[160px]`} style={{animationDelay: `${idx * -0.7}s`}}>
                  <span className="text-xl sm:text-2xl lg:text-3xl">{tool.icon}</span>
                  <div>
                    <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest opacity-60 mb-0.5 sm:mb-1">Tools</p>
                    <p className="text-[10px] sm:text-xs lg:text-sm font-black tracking-tight">{tool.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="security" className="py-16 sm:py-24 lg:py-40 px-4 sm:px-6 bg-slate-50/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 sm:mb-16 lg:mb-24 reveal">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-slate-900 mb-4 sm:mb-6 lg:mb-8 tracking-tighter">数据安全，我们最重视</h2>
            <p className="text-slate-500 text-base sm:text-lg lg:text-xl font-medium max-w-2xl mx-auto px-4">您的数据只属于您。我们采用企业级安全标准，确保您的研究资料绝对安全。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
            {[
              { icon: <svg className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>, title: '端到端加密', desc: '所有数据传输均采用 TLS 1.3 加密，存储数据使用 AES-256 加密标准。' },
              { icon: <svg className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>, title: '隐私优先', desc: '我们不会将您的数据用于训练 AI 模型，您的知识产权始终归您所有。' },
              { icon: <svg className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" /></svg>, title: '本地优先', desc: '支持本地存储模式，您可以选择将敏感数据完全保留在本地设备。' },
              { icon: <svg className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, title: '合规认证', desc: '符合 GDPR、CCPA 等国际数据保护法规，定期接受第三方安全审计。' },
            ].map((item, i) => (
              <div key={i} className="group p-6 sm:p-8 lg:p-10 bg-white rounded-3xl sm:rounded-[36px] lg:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 sm:w-14 lg:w-16 sm:h-14 lg:h-16 bg-slate-50 rounded-xl sm:rounded-2xl flex items-center justify-center mb-6 sm:mb-8">
                  {item.icon}
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-slate-900 mb-2 sm:mb-3 lg:mb-4">{item.title}</h3>
                <p className="text-slate-500 text-sm sm:text-base lg:text-lg font-medium leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 lg:py-40 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto bg-slate-900 rounded-3xl sm:rounded-[50px] lg:rounded-[80px] p-8 sm:p-12 lg:p-16 xl:p-32 text-center relative overflow-hidden reveal">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/50 via-purple-900/40 to-indigo-900/50 pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-8xl font-black text-white mb-6 sm:mb-8 lg:mb-10 tracking-tighter leading-none">准备好赋予资料 <br /> 新的生命了吗？</h2>
            <p className="text-slate-400 text-base sm:text-lg lg:text-xl xl:text-2xl font-medium mb-8 sm:mb-12 lg:mb-16 max-w-3xl mx-auto px-4">
              与来自哈佛、Google 以及全球顶尖研究机构的精英们一起，进入 AI 增强研究的新纪元。
            </p>
            <button onClick={onStart} className="group w-full sm:w-auto px-10 sm:px-12 lg:px-16 py-5 sm:py-6 lg:py-8 bg-white text-black rounded-2xl sm:rounded-[28px] lg:rounded-[32px] font-black text-lg sm:text-xl lg:text-2xl shadow-2xl hover:scale-105 sm:hover:scale-110 active:scale-95 transition-all flex items-center justify-center gap-4 sm:gap-6 mx-auto">
              立即免费试用
              <svg className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <footer className="py-12 sm:py-16 lg:py-24 border-t border-slate-100 reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8 sm:gap-10 lg:gap-12">
          <div className="flex flex-col items-center md:items-start gap-3 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-black rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
                <svg className="text-white w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="font-black text-lg sm:text-xl lg:text-2xl tracking-tighter">NotebookLM</span>
            </div>
            <p className="text-slate-400 font-bold text-xs sm:text-sm tracking-tight">您的智能第二大脑。</p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 lg:gap-12 text-xs sm:text-sm font-bold text-slate-400">
            <a href="#" className="hover:text-black transition-colors">Terms</a>
            <a href="#" className="hover:text-black transition-colors">Privacy</a>
            <a href="#" className="hover:text-black transition-colors">Help</a>
            <a href="#" className="hover:text-black transition-colors">Twitter</a>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 lg:gap-5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-black hover:bg-slate-100 transition-all cursor-pointer">
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-black hover:bg-slate-100 transition-all cursor-pointer">
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
        </div>
        <div className="text-center mt-8 sm:mt-12 text-[9px] sm:text-[10px] font-black text-slate-300 uppercase tracking-widest">
          © 2024 Gemini Notebook Lab. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
