
import React, { useState, useEffect, useCallback } from 'react';
import { Book, User, ViewType, ChatMessage } from './types';
import Sidebar from './components/Sidebar';
import LibraryView from './components/LibraryView';
import AddBook from './components/AddBook';
import StatsView from './components/StatsView';
import DiscoveryView from './components/DiscoveryView';
import AuthPage from './components/AuthPage';
import InsightsView from './components/InsightsView';
import SearchBooks from './components/SearchBooks';
import { BookOpen, User as UserIcon, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('Library');
  const [library, setLibrary] = useState<Book[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Load user from local storage
  useEffect(() => {
    const savedUser = localStorage.getItem('biblio_current_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      const allUsers = JSON.parse(localStorage.getItem('biblio_users') || '{}');
      setLibrary(allUsers[userData.username]?.library || []);
    }
  }, []);

  // Persist library
  useEffect(() => {
    if (user) {
      const allUsers = JSON.parse(localStorage.getItem('biblio_users') || '{}');
      allUsers[user.username] = { ...allUsers[user.username], library };
      localStorage.setItem('biblio_users', JSON.stringify(allUsers));
    }
  }, [library, user]);

  const handleLogin = (username: string) => {
    const allUsers = JSON.parse(localStorage.getItem('biblio_users') || '{}');
    if (!allUsers[username]) {
      allUsers[username] = { username, library: [] };
      localStorage.setItem('biblio_users', JSON.stringify(allUsers));
    }
    const loggedInUser = { username, library: allUsers[username].library };
    setUser(loggedInUser);
    setLibrary(loggedInUser.library);
    localStorage.setItem('biblio_current_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setLibrary([]);
    setChatHistory([]);
    localStorage.removeItem('biblio_current_user');
  };

  const addBook = (book: Omit<Book, 'id' | 'addedDate'>) => {
    const newBook: Book = {
      ...book,
      id: crypto.randomUUID(),
      addedDate: new Date().toISOString()
    };
    setLibrary(prev => [newBook, ...prev]);
  };

  const removeBook = (id: string) => {
    setLibrary(prev => prev.filter(b => b.id !== id));
  };

  const toggleReadStatus = (id: string) => {
    setLibrary(prev => prev.map(b => 
      b.id === id ? { ...b, readStatus: b.readStatus === 'Read' ? 'Unread' : 'Read' } : b
    ));
  };

  const updateInsight = (id: string, insight: string) => {
    setLibrary(prev => prev.map(b => b.id === id ? { ...b, aiInsight: insight } : b));
  };

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <div className="md:w-64 no-print">
        <Sidebar 
          currentView={currentView} 
          setView={setCurrentView} 
          user={user} 
          onLogout={handleLogout}
          library={library}
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
        />
      </div>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8 no-print">
          <div>
            <h1 className="text-3xl font-extrabold gradient-text">BiblioAI</h1>
            <p className="text-slate-500 font-medium">Elevate Your Reading Experience</p>
          </div>
          <div className="flex items-center gap-4 bg-white p-2 px-4 rounded-full shadow-sm border border-slate-100">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
              <UserIcon size={18} />
            </div>
            <span className="font-semibold text-slate-700">{user.username}</span>
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-500 transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto">
          {currentView === 'Library' && (
            <LibraryView 
              library={library} 
              onRemove={removeBook} 
              onToggleStatus={toggleReadStatus}
              onUpdateInsight={updateInsight}
            />
          )}
          {currentView === 'Add' && <AddBook onAdd={addBook} setView={setCurrentView} />}
          {currentView === 'Search' && <SearchBooks library={library} />}
          {currentView === 'Stats' && <StatsView library={library} />}
          {currentView === 'Insights' && <InsightsView library={library} />}
          {currentView === 'Discovery' && <DiscoveryView onAdd={addBook} />}
        </div>
      </main>
    </div>
  );
};

export default App;
