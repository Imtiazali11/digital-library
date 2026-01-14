
import React, { useState, useMemo } from 'react';
import { Book } from '../types';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

interface Props {
  library: Book[];
}

const SearchBooks: React.FC<Props> = ({ library }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const genres = useMemo(() => {
    return ['All', ...Array.from(new Set(library.map(b => b.genre)))];
  }, [library]);

  const filteredBooks = useMemo(() => {
    return library.filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           book.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre = genreFilter === 'All' || book.genre === genreFilter;
      const matchesStatus = statusFilter === 'All' || book.readStatus === statusFilter;
      return matchesSearch && matchesGenre && matchesStatus;
    });
  }, [library, searchTerm, genreFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <input 
            type="text"
            placeholder="Search titles or authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all font-medium"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px] flex items-center gap-3 bg-slate-50 px-4 rounded-2xl border border-slate-200">
            <Filter size={18} className="text-slate-400" />
            <select 
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="flex-1 py-3 bg-transparent focus:outline-none text-sm font-bold text-slate-600 appearance-none cursor-pointer"
            >
              {genres.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div className="flex-1 min-w-[200px] flex items-center gap-3 bg-slate-50 px-4 rounded-2xl border border-slate-200">
            <SlidersHorizontal size={18} className="text-slate-400" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 py-3 bg-transparent focus:outline-none text-sm font-bold text-slate-600 appearance-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Read">Read</option>
              <option value="Unread">Unread</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBooks.length > 0 ? (
          filteredBooks.map(book => (
            <div key={book.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-colors">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                book.readStatus === 'Read' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'
              }`}>
                {book.title.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-slate-800 truncate">{book.title}</h4>
                <p className="text-xs text-slate-500 truncate">{book.author}</p>
              </div>
              <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${
                book.readStatus === 'Read' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
              }`}>
                {book.readStatus}
              </span>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400">No books match your filters.</div>
        )}
      </div>
    </div>
  );
};

export default SearchBooks;
