
import React, { useState } from 'react';
import { ViewType, User, Book, ChatMessage } from '../types';
import { chatWithAssistant } from '../services/gemini';
import { 
  Library, 
  PlusCircle, 
  Search, 
  BarChart3, 
  Sparkles, 
  Compass, 
  Send,
  Bot,
  LogOut,
  BookOpen,
  User as UserIcon
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewType;
  setView: (v: ViewType) => void;
  user: User;
  onLogout: () => void;
  library: Book[];
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setView, 
  user, 
  onLogout,
  library,
  chatHistory,
  setChatHistory
}) => {
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'Library', label: 'My Library', icon: <Library size={20} /> },
    { id: 'Add', label: 'Add Book', icon: <PlusCircle size={20} /> },
    { id: 'Search', label: 'Search My Books', icon: <Search size={20} /> },
    { id: 'Collections', label: 'Collections', icon: <BookOpen size={20} /> },
    { id: 'Stats', label: 'Statistics', icon: <BarChart3 size={20} /> },
    { id: 'Insights', label: 'AI Insights', icon: <Sparkles size={20} /> },
    { id: 'Discovery', label: 'Discovery', icon: <Compass size={20} /> },
    { id: 'Profile', label: 'My Profile', icon: <UserIcon size={20} /> },
  ];

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setIsLoading(true);

    try {
      const response = await chatWithAssistant(chatInput, library);
      setChatHistory(prev => [...prev, { role: 'ai', content: response }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', content: "Error connecting to AI." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-slate-200 shadow-sm p-4">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white">
          <Sparkles size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-800">Imtiaz</span>
      </div>

      <nav className="space-y-1 mb-8">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              currentView === item.id 
                ? 'bg-indigo-50 text-indigo-600' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
        
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-rose-500 hover:bg-rose-50 transition-all mt-4"
        >
          <LogOut size={20} />
          Logout
        </button>
      </nav>

      <div className="flex-1 overflow-hidden flex flex-col border-t border-slate-100 pt-6">
        <div className="flex items-center gap-2 mb-4 text-indigo-600 font-bold text-sm uppercase tracking-wider px-2">
          <Bot size={18} />
          Assistant
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 text-sm scrollbar-hide">
          {chatHistory.length === 0 && (
            <p className="text-slate-400 text-center px-4 italic">
              Ask me anything about your books or for recommendations!
            </p>
          )}
          {chatHistory.map((chat, idx) => (
            <div key={idx} className={`p-2 rounded-lg ${chat.role === 'user' ? 'bg-slate-100 ml-4' : 'bg-indigo-50 mr-4 text-indigo-800'}`}>
              <span className="font-bold text-[10px] uppercase block mb-1 opacity-60">
                {chat.role === 'user' ? 'You' : 'AI'}
              </span>
              {chat.content}
            </div>
          ))}
          {isLoading && <div className="text-indigo-600 animate-pulse text-xs px-2">Assistant is thinking...</div>}
        </div>

        <form onSubmit={handleChat} className="relative">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask AI..."
            className="w-full pl-3 pr-10 py-2.5 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
          />
          <button 
            type="submit" 
            disabled={isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-500 hover:text-indigo-700 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Sidebar;
