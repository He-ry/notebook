
import React, { useState } from 'react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  const handleGuestLogin = () => {
    onLogin();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f8fafd] p-4 sm:p-6">
      <div className="w-full max-w-[440px] p-6 sm:p-8 md:p-12 bg-white rounded-3xl sm:rounded-[36px] md:rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-50 flex flex-col items-center">
        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#131b2c] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
          <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-[#131b2c] mb-1 sm:mb-2 tracking-tight">NotebookLM</h1>
        <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 sm:mb-10">智能研究助理</p>

        <form onSubmit={handleSubmit} className="w-full flex flex-col items-center">
          <div className="w-full space-y-3 sm:space-y-4">
            <div className="relative">
              <input
                type="email"
                placeholder="电子邮箱"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-[#f8fafd] border border-transparent rounded-xl sm:rounded-2xl focus:bg-white focus:border-blue-100 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all text-sm font-medium placeholder-gray-300"
                required
              />
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-[#f8fafd] border border-transparent rounded-xl sm:rounded-2xl focus:bg-white focus:border-blue-100 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all text-sm font-medium placeholder-gray-300"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 sm:py-4 mt-1 sm:mt-2 bg-[#131b2c] text-white rounded-xl sm:rounded-2xl font-bold text-sm hover:bg-gray-800 active:scale-[0.98] transition-all shadow-xl shadow-gray-200"
            >
              立即登录
            </button>
          </div>

          <button 
            type="button" 
            onClick={handleGuestLogin}
            className="mt-4 sm:mt-6 text-[10px] sm:text-[11px] font-bold text-gray-400 hover:text-gray-600 uppercase tracking-widest transition-colors"
          >
            以游客身份登录
          </button>
        </form>

        <div className="mt-6 sm:mt-8">
          <p className="text-[9px] sm:text-[10px] text-gray-300 font-bold uppercase tracking-widest leading-relaxed text-center max-w-[200px] sm:max-w-[240px]">
            登录即代表您同意我们的服务条款与隐私政策
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
