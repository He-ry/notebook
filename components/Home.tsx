
import React, { useState, useMemo } from 'react';
import { Notebook } from '../types';

interface HomeProps {
  notebooks: Notebook[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

type FilterTab = 'all' | 'mine' | 'featured';
type ViewMode = 'grid' | 'list';
type SortOrder = 'recent' | 'az';

const Home: React.FC<HomeProps> = ({ notebooks, onSelect, onCreate, onDelete }) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortOrder, setSortOrder] = useState<SortOrder>('recent');
  const [showAllFeatured, setShowAllFeatured] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [notebookToDelete, setNotebookToDelete] = useState<Notebook | null>(null);

  const processedNotebooks = useMemo(() => {
    let filtered = [...notebooks];
    if (activeTab === 'mine') filtered = filtered.filter(nb => !nb.isFeatured);
    else if (activeTab === 'featured') filtered = filtered.filter(nb => nb.isFeatured);

    filtered.sort((a, b) => {
      if (sortOrder === 'recent') return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
      return a.title.localeCompare(b.title);
    });
    return filtered;
  }, [notebooks, activeTab, sortOrder]);

  const featuredList = useMemo(() => {
    const featured = notebooks.filter(nb => nb.isFeatured);
    return showAllFeatured ? featured : featured.slice(0, 4);
  }, [notebooks, showAllFeatured]);

  return (
    <div className="min-h-screen bg-white custom-scrollbar overflow-y-auto" onClick={() => setOpenMenuId(null)}>
      {notebookToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" onClick={() => setNotebookToDelete(null)} />
          <div className="bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-6 w-full max-w-[320px] relative z-10 animate-in zoom-in-95 fade-in duration-200 flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-red-50 text-[#ef4444] rounded-full flex items-center justify-center mb-5">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </div>
            <h4 className="text-[17px] font-bold text-[#1f1f1f] mb-3">确定删除此本地笔记本？</h4>
            <p className="text-[13px] text-gray-500 leading-relaxed mb-8 font-medium px-4">
              “{notebookToDelete.title}” 及其所有本地缓存的资料将被永久移除。
            </p>
            <div className="flex flex-col gap-2.5 w-full">
              <button onClick={() => {onDelete(notebookToDelete.id); setNotebookToDelete(null);}} className="w-full py-3.5 bg-[#ef4444] text-white rounded-[20px] font-bold text-[14px] hover:bg-red-600 transition-all active:scale-[0.98]">确认删除</button>
              <button onClick={() => setNotebookToDelete(null)} className="w-full py-3.5 bg-[#f8f9fa] text-gray-500 rounded-[20px] font-bold text-[14px] hover:bg-gray-100 transition-all active:scale-[0.98]">取消</button>
            </div>
          </div>
        </div>
      )}

      <header className="h-16 border-b flex items-center px-8 justify-between sticky top-0 bg-white/90 backdrop-blur-md z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">本地研究助手</h1>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[11px] font-bold bg-gray-100 text-gray-500 px-3 py-1 rounded-full uppercase tracking-widest">离线模式</span>
          <div className="w-8 h-8 bg-emerald-700 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-emerald-50">YI</div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-8 py-12">
        <div className="flex items-center gap-2 mb-10">
          {['all', 'mine', 'featured'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === tab ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>
              {tab === 'all' ? '全部' : tab === 'mine' ? '我的' : '推荐'}
            </button>
          ))}
        </div>

        {(activeTab === 'all' || activeTab === 'featured') && featuredList.length > 0 && (
          <section className="mb-20">
            <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2">
              精选示例
              <span className="text-xs font-normal text-gray-400">(只读)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredList.map(nb => (
                <div key={`f-${nb.id}`} onClick={() => onSelect(nb.id)} className="group relative h-[220px] rounded-[24px] overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 bg-gray-100">
                  <img src={nb.thumbnail} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90" alt="" onError={(e) => (e.currentTarget.src = 'https://placehold.co/400x200/4285f4/white?text=Offline+Thumbnail')} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-white font-bold text-lg line-clamp-2 leading-tight">{nb.title}</h3>
                    <p className="text-[10px] text-white/50 mt-2">{nb.lastModified} • {nb.sources.length} 来源</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">我的本地存储</h2>
            <button onClick={onCreate} className="flex items-center gap-2 px-6 py-2 bg-black text-white rounded-full text-sm font-black hover:bg-gray-800 transition-all active:scale-95">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
              新建本地笔记本
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            <div onClick={onCreate} className="h-[180px] bg-gray-50 border-2 border-dashed border-gray-200 rounded-[28px] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-gray-100 transition-all group">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
              </div>
              <span className="text-sm font-bold text-gray-600">添加新空间</span>
            </div>

            {processedNotebooks.map(nb => (
              <div key={nb.id} onClick={() => onSelect(nb.id)} className="h-[180px] bg-[#f0f4f9] p-7 rounded-[28px] flex flex-col justify-between cursor-pointer hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-blue-50 group relative">
                <div className="flex justify-between items-start">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${nb.isFeatured ? 'bg-purple-100 text-purple-600' : 'bg-white text-blue-500'}`}>
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14h-2v-2h2zm0-4h-2V7h2z"/></svg>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === nb.id ? null : nb.id); }} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                  </button>
                  {openMenuId === nb.id && (
                    <div className="absolute right-0 top-full mt-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden py-1">
                      <button onClick={(e) => { e.stopPropagation(); setNotebookToDelete(nb); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2">
                        删除
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-gray-900 line-clamp-2 leading-snug">{nb.title}</h4>
                  <p className="text-[11px] text-gray-400 mt-1 font-bold uppercase tracking-tight">{nb.lastModified}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
