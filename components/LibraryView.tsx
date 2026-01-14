
import React from 'react';
import { Book } from '../types';
import { Trash2, CheckCircle2, Circle, Sparkles, BookOpen } from 'lucide-react';
import { generateBookInsight } from '../services/gemini';

interface Props {
  library: Book[];
  onRemove: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onUpdateInsight: (id: string, insight: string) => void;
}

const LibraryView: React.FC<Props> = ({ library, onRemove, onToggleStatus, onUpdateInsight }) => {
  const handleGenerateInsight = async (id: string, title: string, author: string) => {
    const insight = await generateBookInsight(title, author);
    onUpdateInsight(id, insight);
  };

  if (library.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 mb-6">
          <BookOpen size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Your library is empty</h2>
        <p className="text-slate-500 max-w-xs">Start building your collection by adding books manually or discovering new titles.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {library.map(book => (
        <div key={book.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col group">
          <div className={`absolute top-0 left-0 w-1 h-full ${book.readStatus === 'Read' ? 'bg-emerald-400' : 'bg-indigo-400'}`} />
          
          <div className="flex justify-between items-start mb-4">
            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
              book.readStatus === 'Read' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
            }`}>
              {book.readStatus}
            </span>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => onToggleStatus(book.id)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                title={book.readStatus === 'Read' ? 'Mark as Unread' : 'Mark as Read'}
              >
                {book.readStatus === 'Read' ? <Circle size={16} /> : <CheckCircle2 size={16} />}
              </button>
              <button 
                onClick={() => onRemove(book.id)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Remove Book"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <h3 className="text-xl font-bold text-slate-800 leading-tight mb-1">{book.title}</h3>
          <p className="text-slate-500 font-medium mb-4">{book.author}</p>

          <div className="flex flex-wrap gap-2 text-xs font-semibold mb-6">
            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{book.genre}</span>
            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{book.publicationYear}</span>
          </div>

          <div className="mt-auto space-y-4">
            {book.aiInsight ? (
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 text-indigo-200">
                  <Sparkles size={24} />
                </div>
                <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <Sparkles size={12} />
                  AI Insight
                </h4>
                <p className="text-sm text-indigo-800 line-clamp-3 leading-relaxed italic">
                  "{book.aiInsight}"
                </p>
                <button 
                  onClick={() => handleGenerateInsight(book.id, book.title, book.author)}
                  className="mt-2 text-[10px] text-indigo-500 font-bold hover:underline"
                >
                  Regenerate
                </button>
              </div>
            ) : (
              <button 
                onClick={() => handleGenerateInsight(book.id, book.title, book.author)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-indigo-100 text-indigo-500 font-bold text-sm hover:bg-indigo-50 transition-colors group/ai"
              >
                <Sparkles size={16} className="group-hover/ai:animate-pulse" />
                Generate AI Insight
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default LibraryView;
