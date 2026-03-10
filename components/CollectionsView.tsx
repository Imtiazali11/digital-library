
import React, { useState } from 'react';
import { Collection, Book } from '../types';
import { Plus, Trash2, BookOpen, ChevronRight, FolderPlus, X, FileText, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PdfReader from './PdfReader';

interface Props {
  collections: Collection[];
  library: Book[];
  onAddCollection: (name: string, description: string) => void;
  onRemoveCollection: (id: string) => void;
  onToggleBook: (collectionId: string, bookId: string) => void;
  onUpdateBook: (id: string, updates: Partial<Book>) => void;
}

const CollectionsView: React.FC<Props> = ({ collections, library, onAddCollection, onRemoveCollection, onToggleBook, onUpdateBook }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [viewingPdf, setViewingPdf] = useState<{ id: string; title: string; data: string; initialPage?: number } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddCollection(newName.trim(), newDesc.trim());
      setNewName('');
      setNewDesc('');
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Reading Paths</h2>
          <p className="text-slate-500 font-medium">Curated collections for your learning journey</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-6 py-3 gradient-bg text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:-translate-y-1 transition-all"
        >
          <FolderPlus size={20} />
          Create Path
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Collection Name (e.g., Mastering AI)"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                />
                <input 
                  type="text" 
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Description (Optional)"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none transition-all"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all"
                >
                  Create Collection
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map(collection => (
          <motion.div 
            key={collection.id}
            layout
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                <BookOpen size={24} />
              </div>
              <button 
                onClick={() => onRemoveCollection(collection.id)}
                className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-1">{collection.name}</h3>
            <p className="text-sm text-slate-500 font-medium mb-4 line-clamp-2">{collection.description || 'No description provided.'}</p>
            
            <div className="flex items-center justify-between mt-auto">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {collection.bookIds.length} {collection.bookIds.length === 1 ? 'Book' : 'Books'}
              </span>
              <button 
                onClick={() => setSelectedCollection(collection)}
                className="flex items-center gap-1 text-sm font-bold text-indigo-600 hover:translate-x-1 transition-transform"
              >
                Manage
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {collections.length === 0 && !isAdding && (
        <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-6">
            <FolderPlus size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No Reading Paths yet</h3>
          <p className="text-slate-500 max-w-xs mx-auto">Create collections to organize your books into structured learning paths.</p>
        </div>
      )}

      {/* Manage Collection Modal */}
      <AnimatePresence>
        {selectedCollection && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl max-h-[80vh] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                <div>
                  <h3 className="text-2xl font-black text-slate-800">{selectedCollection.name}</h3>
                  <p className="text-sm text-slate-500 font-medium">Add or remove books from this path</p>
                </div>
                <button 
                  onClick={() => setSelectedCollection(null)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {library.map(book => {
                  const isInCollection = selectedCollection.bookIds.includes(book.id);
                  return (
                    <div 
                      key={book.id}
                      className={`flex flex-col p-4 rounded-2xl border transition-all ${
                        isInCollection ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-800 leading-tight">{book.title}</h4>
                          <p className="text-xs text-slate-500 font-medium">{book.author}</p>
                        </div>
                        <button 
                          onClick={() => onToggleBook(selectedCollection.id, book.id)}
                          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                            isInCollection 
                              ? 'bg-indigo-600 text-white shadow-md' 
                              : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {isInCollection ? 'Remove' : 'Add'}
                        </button>
                      </div>

                      {isInCollection && (
                        <div className="space-y-3 pt-3 border-t border-indigo-100/50">
                          {/* Progress Info */}
                          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                            <span className="text-slate-400">Reading Progress</span>
                            <span className="text-indigo-600">
                              {book.progress || 0}% 
                              {book.currentPage && book.totalPages && ` (${book.currentPage}/${book.totalPages} pages)`}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-indigo-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-indigo-600 transition-all duration-500" 
                              style={{ width: `${book.progress || 0}%` }}
                            />
                          </div>

                          {/* PDF Actions */}
                          <div className="flex gap-2">
                            {book.pdfUrl && (
                              <button 
                                onClick={() => window.open(book.pdfUrl, '_blank')}
                                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-white text-indigo-600 font-bold text-[10px] border border-indigo-100 hover:bg-indigo-50 transition-all"
                              >
                                <ExternalLink size={12} />
                                Web PDF
                              </button>
                            )}
                            {book.pdfData && (
                              <button 
                                onClick={() => setViewingPdf({
                                  id: book.id,
                                  title: book.title,
                                  data: book.pdfData!,
                                  initialPage: book.currentPage || 1
                                })}
                                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-indigo-600 text-white font-bold text-[10px] hover:bg-indigo-700 transition-all shadow-sm"
                              >
                                <FileText size={12} />
                                Read Now
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {library.length === 0 && (
                  <p className="text-center text-slate-400 py-10">Your library is empty. Add some books first!</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Reader Modal */}
      <AnimatePresence>
        {viewingPdf && (
          <PdfReader 
            data={viewingPdf.data}
            title={viewingPdf.title}
            initialPage={viewingPdf.initialPage}
            onClose={() => setViewingPdf(null)}
            onProgressUpdate={(page, total) => {
              const progress = Math.round((page / total) * 100);
              onUpdateBook(viewingPdf.id, {
                currentPage: page,
                totalPages: total,
                progress: progress,
                readStatus: progress === 100 ? 'Read' : 'Unread'
              });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollectionsView;
