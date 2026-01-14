
import React, { useState, useEffect } from 'react';
import { Book } from '../types';
import { generateLibrarySummary, getBookRecommendations } from '../services/gemini';
import { Sparkles, Library, BookCopy, Printer } from 'lucide-react';

interface Props {
  library: Book[];
}

const InsightsView: React.FC<Props> = ({ library }) => {
  const [summary, setSummary] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    if (library.length > 0) {
      loadInsights();
    }
  }, [library]);

  const loadInsights = async () => {
    setLoadingSummary(true);
    setLoadingRecs(true);
    const [sum, recs] = await Promise.all([
      generateLibrarySummary(library),
      getBookRecommendations(library)
    ]);
    setSummary(sum);
    setRecommendations(recs);
    setLoadingSummary(false);
    setLoadingRecs(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (library.length === 0) {
    return <div className="text-center py-20 text-slate-400">Add books to generate AI collection analysis.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center mb-4 no-print">
        <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3">
          <Sparkles className="text-indigo-600" />
          Intelligent Collection Analysis
        </h2>
        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-bold transition-all shadow-sm"
        >
          <Printer size={18} />
          Print Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <Library className="text-indigo-500" />
            Library Summary
          </h3>
          {loadingSummary ? (
            <div className="space-y-4">
              <div className="h-4 bg-slate-100 rounded-full animate-pulse w-full"></div>
              <div className="h-4 bg-slate-100 rounded-full animate-pulse w-5/6"></div>
              <div className="h-4 bg-slate-100 rounded-full animate-pulse w-full"></div>
            </div>
          ) : (
            <div className="prose prose-indigo prose-sm text-slate-600 max-w-none leading-relaxed">
              {summary || "Generating summary..."}
            </div>
          )}
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <BookCopy className="text-indigo-500" />
            Smart Recommendations
          </h3>
          {loadingRecs ? (
            <div className="space-y-4">
              <div className="h-4 bg-slate-100 rounded-full animate-pulse w-full"></div>
              <div className="h-4 bg-slate-100 rounded-full animate-pulse w-full"></div>
              <div className="h-4 bg-slate-100 rounded-full animate-pulse w-4/6"></div>
            </div>
          ) : (
            <div className="prose prose-indigo prose-sm text-slate-600 max-w-none leading-relaxed">
              {recommendations || "Finding recommendations..."}
            </div>
          )}
        </div>
      </div>

      <div className="bg-indigo-900 rounded-3xl p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8 no-print">
        <div className="max-w-xl">
          <h2 className="text-3xl font-extrabold mb-4">Export Your Collection</h2>
          <p className="text-indigo-100 opacity-80 leading-relaxed">
            Need a hard copy or a digital report of your entire library including AI insights? 
            Generate a clean, printable view of your collection with just one click.
          </p>
        </div>
        <button 
          onClick={handlePrint}
          className="bg-white text-indigo-900 px-8 py-4 rounded-2xl font-black text-lg hover:scale-105 transition-transform shadow-2xl shadow-indigo-950/20"
        >
          Generate Report
        </button>
      </div>

      {/* Hidden view for printing */}
      <div className="hidden print:block print:p-0">
        <h1 className="text-4xl font-bold mb-4">BiblioAI Library Report</h1>
        <p className="text-slate-500 mb-8">Generated on {new Date().toLocaleDateString()}</p>
        
        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Collection Summary</h2>
        <div className="mb-8 whitespace-pre-wrap">{summary}</div>

        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Recommendations</h2>
        <div className="mb-8 whitespace-pre-wrap">{recommendations}</div>

        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Full Book List</h2>
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">Title</th>
              <th className="text-left py-2">Author</th>
              <th className="text-left py-2">Genre</th>
              <th className="text-left py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {library.map(book => (
              <tr key={book.id} className="border-b text-sm">
                <td className="py-2">{book.title}</td>
                <td className="py-2">{book.author}</td>
                <td className="py-2">{book.genre}</td>
                <td className="py-2">{book.readStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InsightsView;
