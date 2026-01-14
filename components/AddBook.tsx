
import React, { useState } from 'react';
import { Book, ViewType } from '../types';
import { BookOpen, User as UserIcon, Calendar, Tag, Check, ArrowLeft } from 'lucide-react';

interface Props {
  onAdd: (book: Omit<Book, 'id' | 'addedDate'>) => void;
  setView: (v: ViewType) => void;
}

const AddBook: React.FC<Props> = ({ onAdd, setView }) => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    publicationYear: new Date().getFullYear(),
    genre: 'Fiction',
    readStatus: 'Unread' as 'Read' | 'Unread'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.author) return;
    onAdd(formData);
    setView('Library');
  };

  const genres = ["Fiction", "Non-Fiction", "Science", "Technology", "Fantasy", "Romance", "Poetry", "Self-help", "Art", "Religion", "History", "Other"];

  return (
    <div className="max-w-2xl mx-auto">
      <button 
        onClick={() => setView('Library')}
        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-6 font-semibold"
      >
        <ArrowLeft size={18} />
        Back to Library
      </button>

      <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
        <h2 className="text-2xl font-extrabold text-slate-800 mb-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
            <PlusCircle size={24} />
          </div>
          Add New Book
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <BookOpen size={16} className="text-slate-400" />
                Book Title
              </label>
              <input 
                type="text" 
                required
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                placeholder="The Great Gatsby"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <UserIcon size={16} className="text-slate-400" />
                Author
              </label>
              <input 
                type="text" 
                required
                value={formData.author}
                onChange={e => setFormData({...formData, author: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                placeholder="F. Scott Fitzgerald"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Calendar size={16} className="text-slate-400" />
                Year
              </label>
              <input 
                type="number" 
                value={formData.publicationYear}
                onChange={e => setFormData({...formData, publicationYear: parseInt(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Tag size={16} className="text-slate-400" />
                Genre
              </label>
              <select 
                value={formData.genre}
                onChange={e => setFormData({...formData, genre: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all appearance-none"
              >
                {genres.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-slate-700 block">Read Status</label>
            <div className="flex gap-4">
              {['Read', 'Unread'].map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFormData({...formData, readStatus: status as any})}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold border-2 transition-all flex items-center justify-center gap-2 ${
                    formData.readStatus === status 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-indigo-200'
                  }`}
                >
                  {formData.readStatus === status && <Check size={18} />}
                  {status}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 gradient-bg text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-100 hover:-translate-y-1 transition-all mt-4"
          >
            Add Book to My Library
          </button>
        </form>
      </div>
    </div>
  );
};

// Help helper for icon used in form
const PlusCircle = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
);

export default AddBook;
