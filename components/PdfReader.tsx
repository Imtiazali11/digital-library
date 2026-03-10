
import React, { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  X, 
  Loader2, 
  AlertCircle,
  BookOpen,
  Layout,
  ZoomIn,
  ZoomOut,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set worker URL for react-pdf using CDN as a fallback and more reliable method for some environments
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Props {
  data: string;
  title: string;
  initialPage?: number;
  onClose: () => void;
  onProgressUpdate: (currentPage: number, totalPages: number) => void;
}

const PdfReader: React.FC<Props> = ({ data, title, initialPage = 1, onClose, onProgressUpdate }) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(initialPage);
  const [scale, setScale] = useState(1.0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pdfFile, setPdfFile] = useState<any>(data);
  const [viewMode, setViewMode] = useState<'single' | 'double'>('single');
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    // If data is a base64 string, ensure it's handled correctly
    if (typeof data === 'string' && data.startsWith('data:application/pdf;base64,')) {
      setPdfFile(data);
    } else if (typeof data === 'string' && !data.startsWith('http') && data.length > 100) {
      // It might be a raw base64 string without prefix
      setPdfFile(`data:application/pdf;base64,${data}`);
    } else {
      setPdfFile(data);
    }
  }, [data]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setLoading(false);
    onProgressUpdate(pageNumber, numPages);
  }

  function onDocumentLoadError(err: Error) {
    console.error('PDF Load Error:', err);
    setError('Failed to load PDF. The file might be corrupted or in an unsupported format.');
    setLoading(false);
  }

  const changePage = (offset: number) => {
    setDirection(offset);
    setPageNumber(prevPageNumber => {
      const step = viewMode === 'double' ? 2 : 1;
      const newPage = Math.min(Math.max(1, prevPageNumber + (offset * step)), numPages || 1);
      if (numPages) {
        onProgressUpdate(newPage, numPages);
      }
      return newPage;
    });
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullScreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullScreen(false);
      }
    }
  };

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isFullScreen]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex flex-col bg-slate-900/95 backdrop-blur-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 md:p-6 bg-white/5 border-b border-white/10 text-white">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
            <BookOpen size={20} />
          </div>
          <div>
            <h3 className="font-bold truncate max-w-[200px] md:max-w-md leading-none mb-1">{title}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {numPages ? `Page ${pageNumber} of ${numPages}` : 'Loading document...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setViewMode(prev => prev === 'single' ? 'double' : 'single')}
            className={`p-2 rounded-xl transition-all ${viewMode === 'double' ? 'bg-indigo-500 text-white' : 'hover:bg-white/10 text-white'}`}
            title={viewMode === 'single' ? 'Switch to Booklet View' : 'Switch to Single Page'}
          >
            <Layout size={20} />
          </button>

          <div className="hidden md:flex items-center bg-white/10 rounded-xl p-1">
            <button 
              onClick={() => setScale(s => Math.max(0.5, s - 0.1))}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Zoom Out"
            >
              <ZoomOut size={18} />
            </button>
            <span className="px-3 text-xs font-bold w-16 text-center">{Math.round(scale * 100)}%</span>
            <button 
              onClick={() => setScale(s => Math.min(2.0, s + 0.1))}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Zoom In"
            >
              <ZoomIn size={18} />
            </button>
          </div>

          <button 
            onClick={() => {
              const link = document.createElement('a');
              link.href = typeof pdfFile === 'string' ? pdfFile : '';
              link.download = `${title.replace(/\s+/g, '_')}.pdf`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
            title="Download PDF"
          >
            <Download size={20} />
          </button>

          <button 
            onClick={toggleFullScreen}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullScreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>

          <button 
            onClick={onClose}
            className="p-2 hover:bg-rose-500/20 text-rose-400 rounded-xl transition-colors"
            title="Close Reader"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex justify-center items-center p-4 md:p-8 relative custom-scrollbar">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div 
            key={pageNumber + viewMode}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative flex justify-center items-center"
          >
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <Loader2 size={48} className="text-indigo-400 animate-spin mb-4" />
                <p className="text-slate-400 font-bold animate-pulse">Rendering pages...</p>
              </div>
            )}

            {error && (
              <div className="flex flex-col items-center justify-center text-center p-12 bg-white/5 rounded-3xl border border-white/10 max-w-md">
                <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center text-rose-400 mb-6">
                  <AlertCircle size={32} />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">Error Loading PDF</h4>
                <p className="text-slate-400 mb-8">{error}</p>
                <button 
                  onClick={onClose}
                  className="px-8 py-3 bg-white text-slate-900 rounded-2xl font-bold hover:bg-slate-100 transition-all"
                >
                  Go Back
                </button>
              </div>
            )}

            <Document
              file={pdfFile}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={null}
              className={`shadow-2xl flex ${viewMode === 'double' ? 'gap-1' : ''}`}
              options={{
                cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
                cMapPacked: true,
                standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
              }}
            >
              <Page 
                pageNumber={pageNumber} 
                scale={scale} 
                renderAnnotationLayer={true}
                renderTextLayer={true}
                className="rounded-sm overflow-hidden bg-white"
              />
              {viewMode === 'double' && pageNumber + 1 <= (numPages || 0) && (
                <Page 
                  pageNumber={pageNumber + 1} 
                  scale={scale} 
                  renderAnnotationLayer={true}
                  renderTextLayer={true}
                  className="rounded-sm overflow-hidden bg-white"
                />
              )}
            </Document>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Controls */}
      <div className="p-4 md:p-6 bg-white/5 border-t border-white/10 flex items-center justify-center gap-8 text-white">
        <button
          disabled={pageNumber <= 1}
          onClick={() => changePage(-1)}
          className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 disabled:opacity-20 disabled:cursor-not-allowed rounded-2xl font-bold transition-all"
        >
          <ChevronLeft size={20} />
          <span className="hidden md:inline">Previous</span>
        </button>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <input 
              type="number" 
              min={1} 
              max={numPages || 1} 
              value={pageNumber}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val) && val >= 1 && val <= (numPages || 1)) {
                  setPageNumber(val);
                  if (numPages) onProgressUpdate(val, numPages);
                }
              }}
              className="w-12 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-center font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <span className="text-slate-400 font-bold">/ {numPages || '?'}</span>
          </div>
          {numPages && (
            <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300" 
                style={{ width: `${(pageNumber / numPages) * 100}%` }}
              />
            </div>
          )}
        </div>

        <button
          disabled={numPages === null || pageNumber >= numPages}
          onClick={() => changePage(1)}
          className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 disabled:opacity-20 disabled:cursor-not-allowed rounded-2xl font-bold transition-all"
        >
          <span className="hidden md:inline">Next</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </motion.div>
  );
};

export default PdfReader;
