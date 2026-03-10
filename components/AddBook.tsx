
import React, { useState } from 'react';
import { Book, ViewType } from '../types';
import { BookOpen, User as UserIcon, Calendar, Tag, Check, ArrowLeft, FileText, Globe, Upload } from 'lucide-react';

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
    readStatus: 'Unread' as 'Read' | 'Unread',
    pdfUrl: '',
    pdfData: ''
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, pdfData: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.author) return;
    
    let finalPdfUrl = formData.pdfUrl.trim();
    if (finalPdfUrl && !finalPdfUrl.startsWith('http')) {
      finalPdfUrl = `https://${finalPdfUrl}`;
    }
    
    onAdd({ ...formData, pdfUrl: finalPdfUrl });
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

          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <FileText size={16} className="text-indigo-500" />
              Digital Copy (Optional)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <Globe size={14} />
                  PDF URL (Web)
                </label>
                <input 
                  type="url" 
                  value={formData.pdfUrl}
                  onChange={e => setFormData({...formData, pdfUrl: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                  placeholder="https://example.com/book.pdf"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-2">
                  <Upload size={14} />
                  Upload PDF (PC)
                </label>
                <div className="relative">
                  <input 
                    type="file" 
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="pdf-upload"
                  />
                  <label 
                    htmlFor="pdf-upload"
                    className={`w-full px-4 py-2 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-100 transition-all ${formData.pdfData ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'text-slate-500'}`}
                  >
                    {formData.pdfData ? <Check size={14} /> : <Upload size={14} />}
                    {formData.pdfData ? 'PDF Uploaded' : 'Choose PDF File'}
                  </label>
                </div>
              </div>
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
