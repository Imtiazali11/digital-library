
import React, { useState, useEffect } from 'react';
import { Book, Collection } from '../types';
import { 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Sparkles, 
  BookOpen, 
  FileText, 
  ExternalLink, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { generateBookInsight } from '../services/gemini';
import { motion, AnimatePresence } from 'motion/react';
import PdfReader from './PdfReader';

interface Props {
  library: Book[];
  onRemove: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onUpdateInsight: (id: string, insight: string) => void;
  onUpdateBook: (id: string, updates: Partial<Book>) => void;
  collections: Collection[];
  pendingPdfToOpen?: string | null;
  onClearPendingPdf?: () => void;
}

const ITEMS_PER_PAGE = 6;

const LibraryView: React.FC<Props> = ({ library, onRemove, onToggleStatus, onUpdateInsight, onUpdateBook, collections, pendingPdfToOpen, onClearPendingPdf }) => {
  const [viewingPdf, setViewingPdf] = useState<{ id: string; title: string; data: string; initialPage?: number } | null>(null);
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Auto-open PDF if requested
  useEffect(() => {
    if (pendingPdfToOpen) {
      const book = library.find(b => b.id === pendingPdfToOpen);
      if (book && (book.pdfData || book.pdfUrl)) {
        setPdfLoading(true);
        setPdfError(false);
        setViewingPdf({
          id: book.id,
          title: book.title,
          data: (book.pdfData || book.pdfUrl)!,
          initialPage: book.currentPage || 1
        });
        if (onClearPendingPdf) onClearPendingPdf();
      }
    }
  }, [pendingPdfToOpen, library, onClearPendingPdf]);

  // Reset to first page if library changes (e.g. filtering or removal)
  useEffect(() => {
    const totalPages = Math.ceil(library.length / ITEMS_PER_PAGE);
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [library.length, currentPage]);

  const handleGenerateInsight = async (id: string, title: string, author: string) => {
    const insight = await generateBookInsight(title, author);
    onUpdateInsight(id, insight);
  };

  const handleProgressChange = (id: string, value: number) => {
    onUpdateBook(id, { 
      progress: value,
      readStatus: value === 100 ? 'Read' : 'Unread'
    });
  };

  const startEditingNotes = (book: Book) => {
    setEditingNotes(book.id);
    setTempNotes(book.notes || '');
  };

  const saveNotes = (id: string) => {
    onUpdateBook(id, { notes: tempNotes });
    setEditingNotes(null);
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

  const totalPages = Math.ceil(library.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedLibrary = library.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <>
      <div className="space-y-8">
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {paginatedLibrary.map(book => {
              const bookCollections = collections.filter(c => c.bookIds.includes(book.id));
              
              return (
                <motion.div 
                  key={book.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col group"
                >
                  <div className={`absolute top-0 left-0 w-1 h-full ${book.readStatus === 'Read' ? 'bg-emerald-400' : 'bg-indigo-400'}`} />
                  
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-wrap gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
                        book.readStatus === 'Read' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {book.readStatus}
                      </span>
                      {bookCollections.map(c => (
                        <span key={c.id} className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full bg-slate-100 text-slate-500">
                          {c.name}
                        </span>
                      ))}
                      {(book.pdfUrl || book.pdfData) && (
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full bg-amber-100 text-amber-700 flex items-center gap-1">
                          <FileText size={10} />
                          PDF
                        </span>
                      )}
                    </div>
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

                  {/* Progress Bar */}
                  <div className="mb-6 space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <span>Reading Progress</span>
                      <span className="text-indigo-600">{book.progress || 0}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={book.progress || 0}
                      onChange={(e) => handleProgressChange(book.id, parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs font-semibold mb-6">
                    <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{book.genre}</span>
                    <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{book.publicationYear}</span>
                  </div>

                  <div className="space-y-3 mb-6">
                    {book.pdfUrl && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => window.open(book.pdfUrl, '_blank')}
                          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs hover:bg-indigo-100 border border-indigo-200 transition-all"
                        >
                          <ExternalLink size={14} />
                          Open Web
                        </button>
                        <button 
                          onClick={() => {
                            setPdfLoading(true);
                            setPdfError(false);
                            setViewingPdf({ 
                              id: book.id,
                              title: book.title, 
                              data: book.pdfUrl!,
                              initialPage: book.currentPage || 1
                            });
                          }}
                          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-all shadow-sm"
                        >
                          <BookOpen size={14} />
                          Read Here
                        </button>
                      </div>
                    )}

                    {book.pdfData && (
                      <button 
                        onClick={() => {
                          setPdfLoading(true);
                          setPdfError(false);
                          setViewingPdf({ 
                            id: book.id,
                            title: book.title, 
                            data: book.pdfData!,
                            initialPage: book.currentPage || 1
                          });
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs hover:bg-emerald-100 border border-emerald-200 transition-all"
                      >
                        <FileText size={14} />
                        Open Local PDF
                      </button>
                    )}
                    
                    {editingNotes === book.id ? (
                      <div className="space-y-2">
                        <textarea 
                          value={tempNotes}
                          onChange={e => setTempNotes(e.target.value)}
                          className="w-full p-3 text-xs bg-slate-50 border border-indigo-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 min-h-[80px]"
                          placeholder="Add your reading notes..."
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => saveNotes(book.id)}
                            className="flex-1 py-1.5 bg-indigo-600 text-white text-[10px] font-bold rounded-lg"
                          >
                            Save Notes
                          </button>
                          <button 
                            onClick={() => setEditingNotes(null)}
                            className="px-3 py-1.5 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => startEditingNotes(book)}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white text-slate-500 font-bold text-xs hover:bg-slate-50 border border-dashed border-slate-200 transition-all"
                      >
                        <FileText size={14} />
                        {book.notes ? 'Edit Notes' : 'Add Notes'}
                      </button>
                    )}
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
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-6 pt-8 border-t border-slate-100">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={24} />
            </button>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Page</span>
              <span className="text-lg font-black text-indigo-600">{currentPage}</span>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">of {totalPages}</span>
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </div>

      {/* PDF Viewer Modal */}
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
    </>
  );
};

export default LibraryView;
