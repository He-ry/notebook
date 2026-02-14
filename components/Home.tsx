
import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Notebook } from '../types';
import { Coffee, Book, GraduationCap, Briefcase, LogOut, Info, Plus, Grid, List } from 'lucide-react';
import { useToast } from './Toast';

interface HomeProps {
  featuredNotebooks: Notebook[];
  recentNotebooks: Notebook[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onLoadMore: () => void;
  pagination: {
    total: number;
    pages: number;
    currentPage: number;
    hasMore: boolean;
    isLoading: boolean;
  };
}

type FilterTab = 'all' | 'mine' | 'featured';
type ViewMode = 'grid' | 'list';

const CARD_COLORS = [
  { color: 'bg-blue-50', icon: Coffee },
  { color: 'bg-purple-50', icon: Book },
  { color: 'bg-emerald-50', icon: GraduationCap },
  { color: 'bg-orange-50', icon: Briefcase },
  { color: 'bg-pink-50', icon: Book },
  { color: 'bg-cyan-50', icon: Coffee },
  { color: 'bg-amber-50', icon: Briefcase },
  { color: 'bg-rose-50', icon: GraduationCap },
  { color: 'bg-indigo-50', icon: Book },
  { color: 'bg-teal-50', icon: Coffee },
];

const getCardStyle = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash = hash & hash;
  }
  return CARD_COLORS[Math.abs(hash) % CARD_COLORS.length];
};

const Home: React.FC<HomeProps> = ({
  featuredNotebooks,
  recentNotebooks,
  onSelect,
  onCreate,
  onDelete,
  onLoadMore,
  pagination
}) => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [showAllFeatured, setShowAllFeatured] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [notebookToDelete, setNotebookToDelete] = useState<Notebook | null>(null);

  const handleLogout = () => {
    localStorage.removeItem('research_lm_is_logged_in');
    showToast('已退出登录', 'success');
    navigate('/login', { replace: true });
  };

  const featuredList = useMemo(() => {
    return showAllFeatured ? featuredNotebooks : featuredNotebooks.slice(0, 4);
  }, [featuredNotebooks, showAllFeatured]);

  const handleLoadMore = useCallback(() => {
    if (!pagination.isLoading && pagination.hasMore) {
      onLoadMore();
    }
  }, [onLoadMore, pagination.isLoading, pagination.hasMore]);

  const renderFeaturedRow = (nb: Notebook) => (
    <tr key={`f-${nb.id}`} className="group hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => onSelect(nb.id)}>
      <td className="px-4 sm:px-8 py-4 sm:py-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
            <img src={nb.thumbnail} alt="" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = '/thumbnail.svg')} />
          </div>
          <div className="min-w-0">
            <span className="text-xs sm:text-sm font-bold text-gray-900 block truncate">{nb.title}</span>
            <span className="text-[10px] sm:text-xs text-gray-400">{nb.sourcesCount || 0} 来源</span>
          </div>
        </div>
      </td>
      <td className="hidden sm:table-cell px-8 py-5">
        <span className="text-sm font-bold text-gray-400">{nb.createdAt}</span>
      </td>
      <td className="px-4 sm:px-8 py-4 sm:py-5 text-center">
        <span className="px-2 sm:px-3 py-1 bg-purple-50 text-purple-600 text-[10px] sm:text-xs font-bold rounded-full">精选</span>
      </td>
      <td className="hidden sm:table-cell px-8 py-5 text-right">
        <span className="text-xs text-gray-400">只读</span>
      </td>
    </tr>
  );

  const renderRecentRow = (nb: Notebook) => (
    <tr key={nb.id} className="group hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => onSelect(nb.id)}>
      <td className="px-4 sm:px-8 py-4 sm:py-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shadow-sm ${nb.isFeatured ? 'bg-purple-100 text-purple-600' : 'bg-[#f0f4f9] text-blue-500'}`}>
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14h-2v-2h2zm0-4h-2V7h2z"/></svg>
          </div>
          <span className="text-xs sm:text-sm font-bold text-gray-900 truncate">{nb.title}</span>
        </div>
      </td>
      <td className="hidden sm:table-cell px-8 py-5">
        <span className="text-sm font-bold text-gray-400">{nb.lastModified}</span>
      </td>
      <td className="hidden md:table-cell px-8 py-5 text-center">
        <span className="text-sm font-bold text-gray-400">{nb.sourcesCount || 0}</span>
      </td>
      <td className="px-4 sm:px-8 py-4 sm:py-5 text-right">
        <button onClick={(e) => { e.stopPropagation(); setNotebookToDelete(nb); }} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </td>
    </tr>
  );

  const renderFeaturedCard = (nb: Notebook) => (
    <div key={`f-${nb.id}`} onClick={() => onSelect(nb.id)} className="group relative h-[200px] sm:h-[240px] lg:h-[280px] rounded-3xl sm:rounded-[36px] lg:rounded-[40px] overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500 bg-gray-100">
      <img src={nb.thumbnail} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="" onError={(e) => (e.currentTarget.src = '/thumbnail.svg')} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />
      <div className="absolute inset-0 p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center font-black text-slate-900 text-sm sm:text-base shadow-xl">
            {nb.title.charAt(0).toUpperCase()}
          </div>
          <span className="text-white text-xs sm:text-base font-black drop-shadow-md">精选</span>
        </div>
        <div>
          <h3 className="text-white text-lg sm:text-xl lg:text-2xl font-black mb-2 sm:mb-4 leading-tight line-clamp-2 drop-shadow-md">{nb.title}</h3>
          <div className="flex items-center justify-between">
            <div className="text-white/80 text-[10px] sm:text-xs font-black uppercase tracking-widest">
              {nb.createdAt} · {nb.sourcesCount || 0} 个来源
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRecentCard = (nb: Notebook) => {
    const cardStyle = getCardStyle(nb.id);
    const IconComponent = cardStyle.icon;
    
    return (
      <div key={nb.id} onClick={() => onSelect(nb.id)} className={`h-[240px] sm:h-[280px] lg:h-[320px] ${cardStyle.color} p-4 sm:p-6 lg:p-8 rounded-3xl sm:rounded-[40px] lg:rounded-[48px] flex flex-col justify-between cursor-pointer border border-transparent hover:border-white/50 hover:shadow-2xl transition-all duration-500 group relative overflow-hidden`}>
        <div className="flex-grow flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-white/70 rounded-2xl sm:rounded-[28px] lg:rounded-[32px] flex items-center justify-center shadow-md group-hover:scale-110 group-hover:bg-white transition-all duration-500">
            <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-slate-600" />
          </div>
        </div>
        <div>
          <h4 className="font-black text-slate-900 text-base sm:text-lg lg:text-xl mb-2 sm:mb-4 line-clamp-2 leading-tight">{nb.title}</h4>
          <div className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-widest">
            {nb.lastModified} · {nb.sourcesCount || 0} 个来源
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === nb.id ? null : nb.id); }} className="absolute top-3 sm:top-4 right-3 sm:right-4 p-1.5 sm:p-2 text-gray-400 hover:bg-gray-100 rounded-lg sm:rounded-xl opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
        </button>
        {openMenuId === nb.id && (
          <div className="absolute right-3 sm:right-4 top-10 sm:top-14 w-28 sm:w-32 bg-white rounded-xl shadow-xl border border-gray-100 z-20 overflow-hidden py-1">
            <button onClick={(e) => { e.stopPropagation(); setNotebookToDelete(nb); setOpenMenuId(null); }} className="w-full text-left px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-bold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2">
              删除
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderFeaturedList = () => (
    <div className="bg-white rounded-2xl sm:rounded-[32px] border border-gray-100 overflow-hidden shadow-sm animate-in fade-in duration-300">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[400px]">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/30">
              <th className="px-4 sm:px-8 py-4 sm:py-5 text-[10px] sm:text-[12px] font-black text-gray-400 uppercase tracking-widest">笔记本标题</th>
              <th className="hidden sm:table-cell px-8 py-5 text-[12px] font-black text-gray-400 uppercase tracking-widest">创建时间</th>
              <th className="px-4 sm:px-8 py-4 sm:py-5 text-[10px] sm:text-[12px] font-black text-gray-400 uppercase tracking-widest text-center">标签</th>
              <th className="hidden sm:table-cell px-8 py-5 text-[12px] font-black text-gray-400 uppercase tracking-widest text-right">状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {featuredList.map(nb => renderFeaturedRow(nb))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderRecentList = () => (
    <div className="bg-white rounded-2xl sm:rounded-[32px] border border-gray-100 overflow-hidden shadow-sm animate-in fade-in duration-300">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[400px]">
          <thead>
            <tr className="border-b border-gray-50 bg-gray-50/30">
              <th className="px-4 sm:px-8 py-4 sm:py-5 text-[10px] sm:text-[12px] font-black text-gray-400 uppercase tracking-widest">笔记本标题</th>
              <th className="hidden sm:table-cell px-8 py-5 text-[12px] font-black text-gray-400 uppercase tracking-widest">最后修改</th>
              <th className="hidden md:table-cell px-8 py-5 text-[12px] font-black text-gray-400 uppercase tracking-widest text-center">来源数量</th>
              <th className="px-4 sm:px-8 py-4 sm:py-5 text-[10px] sm:text-[12px] font-black text-gray-400 uppercase tracking-widest text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {recentNotebooks.map(nb => renderRecentRow(nb))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="h-full bg-white" onClick={() => setOpenMenuId(null)}>
      {notebookToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" onClick={() => setNotebookToDelete(null)} />
          <div className="bg-white rounded-2xl sm:rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-5 sm:p-6 w-full max-w-[280px] sm:max-w-[320px] relative z-10 animate-in zoom-in-95 fade-in duration-200 flex flex-col items-center text-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-50 text-[#ef4444] rounded-full flex items-center justify-center mb-4 sm:mb-5">
              <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </div>
            <h4 className="text-[15px] sm:text-[17px] font-bold text-[#1f1f1f] mb-2 sm:mb-3">确定删除此本地笔记本？</h4>
            <p className="text-[12px] sm:text-[13px] text-gray-500 leading-relaxed mb-6 sm:mb-8 font-medium px-2 sm:px-4">
              "{notebookToDelete.title}" 及其所有本地缓存的资料将被永久移除。
            </p>
            <div className="flex flex-col gap-2 sm:gap-2.5 w-full">
              <button onClick={() => {onDelete(notebookToDelete.id); setNotebookToDelete(null); showToast('删除成功', 'success');}} className="w-full py-3 sm:py-3.5 bg-[#ef4444] text-white rounded-xl sm:rounded-[20px] font-bold text-[13px] sm:text-[14px] hover:bg-red-600 transition-all active:scale-[0.98]">确认删除</button>
              <button onClick={() => setNotebookToDelete(null)} className="w-full py-3 sm:py-3.5 bg-[#f8f9fa] text-gray-500 rounded-xl sm:rounded-[20px] font-bold text-[13px] sm:text-[14px] hover:bg-gray-100 transition-all active:scale-[0.98]">取消</button>
            </div>
          </div>
        </div>
      )}

      <header className="h-14 sm:h-16 border-b border-gray-100 flex items-center px-4 sm:px-6 lg:px-8 justify-between bg-white sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-black rounded-lg flex items-center justify-center text-white">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900">NotebookLM</h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={() => navigate('/landing')} 
            className="p-1.5 sm:p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="关于"
          >
            <Info className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <span className="hidden sm:inline text-[11px] font-bold bg-gray-100 text-gray-500 px-3 py-1 rounded-full uppercase tracking-widest">离线模式</span>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="退出登录"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline text-sm font-bold">退出</span>
          </button>
        </div>
      </header>

      <div className="h-[calc(100%-3.5rem)] sm:h-[calc(100%-4rem)] overflow-y-auto custom-scrollbar">
        <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-10">
            <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto overflow-x-auto">
              {['all', 'mine', 'featured'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>
                  {tab === 'all' ? '全部' : tab === 'mine' ? '我的' : '推荐'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className="flex items-center bg-gray-50 p-1 rounded-lg sm:rounded-xl border border-gray-100">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                  title="网格视图"
                >
                  <Grid className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                  title="列表视图"
                >
                  <List className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
              <button onClick={onCreate} className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 bg-black text-white rounded-full text-xs sm:text-sm font-black hover:bg-gray-800 transition-all active:scale-95">
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">新建本地笔记本</span>
                <span className="sm:hidden">新建</span>
              </button>
            </div>
          </div>

          {(activeTab === 'all' || activeTab === 'featured') && featuredList.length > 0 && (
            <section className="mb-12 sm:mb-16 lg:mb-20">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 lg:mb-8 flex items-center gap-2">
                精选笔记本
                <span className="text-[10px] sm:text-xs font-normal text-gray-400">(只读)</span>
              </h2>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-10">
                  {featuredList.map(nb => renderFeaturedCard(nb))}
                </div>
              ) : (
                renderFeaturedList()
              )}
            </section>
          )}

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 lg:mb-8">最近打开过的笔记本</h2>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
                <div key="add-new-notebook" onClick={onCreate} className="h-[240px] sm:h-[280px] lg:h-[320px] bg-white border-2 sm:border-3 border-dashed border-slate-200 rounded-3xl sm:rounded-[40px] lg:rounded-[48px] flex flex-col items-center justify-center gap-4 sm:gap-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50/40 transition-all group">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform shadow-sm">
                    <Plus className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10" />
                  </div>
                  <span className="font-black text-sm sm:text-lg lg:text-xl text-slate-500 group-hover:text-blue-600 transition-colors text-center px-2">新建笔记本</span>
                </div>
                {recentNotebooks.map(nb => renderRecentCard(nb))}
              </div>
            ) : (
              renderRecentList()
            )}

            {pagination.hasMore && (
              <div className="flex justify-center mt-6 sm:mt-8">
                <button
                  onClick={handleLoadMore}
                  disabled={pagination.isLoading}
                  className={`px-6 sm:px-8 py-2.5 sm:py-3 bg-gray-100 text-gray-600 rounded-full font-bold text-xs sm:text-sm transition-all ${
                    pagination.isLoading
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-gray-200 active:scale-95'
                  }`}
                >
                  {pagination.isLoading ? '加载中...' : `加载更多 (${recentNotebooks.length}/${pagination.total})`}
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Home;
