
import React, { useState, useEffect, useCallback } from 'react';
import { Book, User, ViewType, ChatMessage, Collection } from './types';
import Sidebar from './components/Sidebar';
import LibraryView from './components/LibraryView';
import AddBook from './components/AddBook';
import StatsView from './components/StatsView';
import DiscoveryView from './components/DiscoveryView';
import AuthPage from './components/AuthPage';
import InsightsView from './components/InsightsView';
import SearchBooks from './components/SearchBooks';
import CollectionsView from './components/CollectionsView';
import ProfileView from './components/ProfileView';
import { BookOpen, User as UserIcon, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('Library');
  const [library, setLibrary] = useState<Book[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [pendingPdfToOpen, setPendingPdfToOpen] = useState<string | null>(null);

  // Load user from local storage or backend
  useEffect(() => {
    const savedUser = localStorage.getItem('imtiaz_current_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setLibrary(userData.library || []);
      setCollections(userData.collections || []);
    }
  }, []);

  // Persist library to backend
  useEffect(() => {
    const syncData = async () => {
      if (user) {
        try {
          await fetch('/api/library/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              username: user.username, 
              library, 
              collections 
            })
          });
          
          // Update local storage for session persistence
          const updatedUser = { ...user, library, collections };
          localStorage.setItem('imtiaz_current_user', JSON.stringify(updatedUser));
        } catch (error) {
          console.error('Failed to sync with backend:', error);
        }
      }
    };

    const timeoutId = setTimeout(syncData, 1000); // Debounce sync
    return () => clearTimeout(timeoutId);
  }, [library, collections, user]);

  const handleLogin = async (username: string, password?: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || 'Login failed');
        return;
      }

      const userData = await response.json();
      setUser(userData);
      setLibrary(userData.library || []);
      setCollections(userData.collections || []);
      localStorage.setItem('imtiaz_current_user', JSON.stringify(userData));
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to connect to server');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setLibrary([]);
    setCollections([]);
    setChatHistory([]);
    localStorage.removeItem('imtiaz_current_user');
  };

  const addBook = (book: Omit<Book, 'id' | 'addedDate'>) => {
    const newBook: Book = {
      ...book,
      id: crypto.randomUUID(),
      addedDate: new Date().toISOString()
    };
    setLibrary(prev => [newBook, ...prev]);
    if (newBook.pdfData || newBook.pdfUrl) {
      setPendingPdfToOpen(newBook.id);
    }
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

  const updateBook = (id: string, updates: Partial<Book>) => {
    setLibrary(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const updateUser = async (updates: Partial<User>) => {
    if (user) {
      try {
        const response = await fetch('/api/user/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: user.username, updates })
        });

        if (response.ok) {
          const updatedUser = await response.json();
          setUser(updatedUser);
          localStorage.setItem('imtiaz_current_user', JSON.stringify(updatedUser));
        }
      } catch (error) {
        console.error('Failed to update user:', error);
      }
    }
  };

  const deleteAccount = async () => {
    if (user && window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        const response = await fetch('/api/user/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: user.username })
        });

        if (response.ok) {
          handleLogout();
        }
      } catch (error) {
        console.error('Failed to delete account:', error);
      }
    }
  };

  const addCollection = (name: string, description: string) => {
    const newCollection: Collection = {
      id: crypto.randomUUID(),
      name,
      description,
      bookIds: []
    };
    setCollections(prev => [...prev, newCollection]);
  };

  const removeCollection = (id: string) => {
    setCollections(prev => prev.filter(c => c.id !== id));
  };

  const toggleBookInCollection = (collectionId: string, bookId: string) => {
    setCollections(prev => prev.map(c => {
      if (c.id === collectionId) {
        const exists = c.bookIds.includes(bookId);
        return {
          ...c,
          bookIds: exists ? c.bookIds.filter(id => id !== bookId) : [...c.bookIds, bookId]
        };
      }
      return c;
    }));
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
            <h1 className="text-3xl font-extrabold gradient-text">Imtiaz</h1>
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
              onUpdateBook={updateBook}
              collections={collections}
              pendingPdfToOpen={pendingPdfToOpen}
              onClearPendingPdf={() => setPendingPdfToOpen(null)}
            />
          )}
          {currentView === 'Add' && <AddBook onAdd={addBook} setView={setCurrentView} />}
          {currentView === 'Search' && <SearchBooks library={library} />}
          {currentView === 'Stats' && <StatsView library={library} />}
          {currentView === 'Insights' && <InsightsView library={library} />}
          {currentView === 'Discovery' && <DiscoveryView onAdd={addBook} />}
          {currentView === 'Collections' && (
            <CollectionsView 
              collections={collections} 
              library={library} 
              onAddCollection={addCollection}
              onRemoveCollection={removeCollection}
              onToggleBook={toggleBookInCollection}
              onUpdateBook={updateBook}
            />
          )}
          {currentView === 'Profile' && (
            <ProfileView 
              user={user!} 
              library={library} 
              onUpdateUser={updateUser}
              onDeleteAccount={deleteAccount}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
