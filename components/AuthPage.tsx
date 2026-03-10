
import React, { useState } from 'react';
import { Sparkles, User as UserIcon, Lock, ArrowRight } from 'lucide-react';

interface Props {
  onLogin: (username: string, password?: string) => void;
}

const AuthPage: React.FC<Props> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim(), password.trim());
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="max-w-4xl w-full flex flex-col md:flex-row bg-white rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="md:w-1/2 p-12 bg-indigo-600 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-20 opacity-10">
            <Sparkles size={200} />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <Sparkles size={32} />
              <span className="text-2xl font-black tracking-tighter">Imtiaz</span>
            </div>
            <h1 className="text-4xl font-extrabold mb-6 leading-tight">Your Digital Library, Reimagined.</h1>
            <p className="text-indigo-100 text-lg opacity-80 leading-relaxed">
              Track your reading journey, discover new horizons with AI-powered insights, and keep your personal collection organized in one beautiful place.
            </p>
          </div>

          <div className="relative z-10 mt-12 grid grid-cols-2 gap-4">
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
              <span className="text-2xl font-bold block">10k+</span>
              <span className="text-xs opacity-60 uppercase font-bold tracking-widest">Books Indexed</span>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
              <span className="text-2xl font-bold block">AI</span>
              <span className="text-xs opacity-60 uppercase font-bold tracking-widest">Smart Insights</span>
            </div>
          </div>
        </div>

        <div className="md:w-1/2 p-12 flex flex-col justify-center bg-white">
          <div className="mb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-2">
              {isRegistering ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-slate-500 font-medium">
              {isRegistering ? 'Join our community of readers today.' : 'Please sign in to your library manager.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Username</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all font-medium"
                />
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Password</label>
              <div className="relative">
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all font-medium"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-4 gradient-bg text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-100 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group"
            >
              {isRegistering ? 'Start My Collection' : 'Access My Library'}
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-slate-500 hover:text-indigo-600 font-bold transition-colors"
            >
              {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
