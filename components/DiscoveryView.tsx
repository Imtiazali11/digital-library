
import React, { useState } from 'react';
import { DiscoveryBook, Book } from '../types';
import { searchOpenLibrary } from '../services/openLibrary';
import { Search, Loader2, Plus, ImageOff, BookOpen, ExternalLink } from 'lucide-react';

interface Props {
  onAdd: (book: Omit<Book, 'id' | 'addedDate'>) => void;
}

const DiscoveryView: React.FC<Props> = ({ onAdd }) => {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'Title' | 'Author' | 'Subject'>('Title');
  const [results, setResults] = useState<DiscoveryBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const docs = await searchOpenLibrary(query, type);
    setResults(docs.slice(0, 12));
    setLoading(false);
  };

  const handleAdd = (book: DiscoveryBook) => {
    const readingUrl = book.ia ? `https://archive.org/details/${book.ia[0]}` : `https://openlibrary.org${book.key}`;
    
    onAdd({
      title: book.title,
      author: book.author_name?.[0] || 'Unknown Author',
      publicationYear: book.first_publish_year || 2024,
      genre: book.subject?.[0] || 'General',
      readStatus: 'Unread',
      pdfUrl: book.ebook_access !== 'no_ebook' ? readingUrl : undefined
    });
    setAddedIds(prev => new Set(prev).add(book.key));
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Explore the Global Library</h2>
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input 
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search by ${type.toLowerCase()}...`}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          </div>
          <select 
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            className="px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all appearance-none cursor-pointer min-w-[120px]"
          >
            <option value="Title">Title</option>
            <option value="Author">Author</option>
            <option value="Subject">Subject</option>
          </select>
          <button 
            type="submit"
            disabled={loading}
            className="px-8 py-3.5 gradient-bg text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : 'Discover'}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-[2/3] bg-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.map(book => (
            <div key={book.key} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col group relative">
              <div className="aspect-[2/3] bg-slate-50 rounded-xl mb-4 overflow-hidden relative border border-slate-50">
                {book.cover_i ? (
                  <img 
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`} 
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <ImageOff size={40} />
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 p-4">
                  {book.ebook_access !== 'no_ebook' && (
                    <a 
                      href={book.ia ? `https://archive.org/details/${book.ia[0]}` : `https://openlibrary.org${book.key}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-indigo-600 text-white py-2 rounded-xl flex items-center justify-center gap-2 text-xs font-bold hover:bg-indigo-700 transition-colors"
                    >
                      <BookOpen size={14} />
                      Read Now
                    </a>
                  )}
                  
                  {addedIds.has(book.key) ? (
                    <div className="w-full bg-emerald-500 text-white py-2 rounded-xl flex items-center justify-center gap-2 text-xs font-bold">
                      <Check size={14} />
                      Collected
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleAdd(book)}
                      className="w-full bg-white text-indigo-600 py-2 rounded-xl flex items-center justify-center gap-2 text-xs font-bold hover:bg-slate-50 transition-colors"
                    >
                      <Plus size={14} />
                      Collect
                    </button>
                  )}
                </div>
              </div>

              <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-tight mb-1">{book.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-1">{book.author_name?.[0] || 'Unknown Author'}</p>
              
              {book.ebook_access !== 'no_ebook' && (
                <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Readable Online
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && results.length === 0 && query && (
        <div className="text-center py-20 text-slate-400 font-medium">No results found for your search. Try another query.</div>
      )}
    </div>
  );
};

const Check = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);

export default DiscoveryView;
