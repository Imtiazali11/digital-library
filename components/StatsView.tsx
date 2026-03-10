
import React from 'react';
import { Book } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line } from 'recharts';
import { FileText, Book as BookIcon, User as UserIcon, Calendar } from 'lucide-react';

interface Props {
  library: Book[];
}

const StatsView: React.FC<Props> = ({ library }) => {
  if (library.length === 0) {
    return <div className="text-center py-20 text-slate-400">Add books to see statistics.</div>;
  }

  const readCount = library.filter(b => b.readStatus === 'Read').length;
  const unreadCount = library.length - readCount;
  const pdfCount = library.filter(b => b.pdfData || b.pdfUrl).length;
  
  const readData = [
    { name: 'Read', value: readCount, color: '#10b981' },
    { name: 'Unread', value: unreadCount, color: '#6366f1' }
  ];

  const genreCounts = library.reduce((acc: any, book) => {
    acc[book.genre] = (acc[book.genre] || 0) + 1;
    return acc;
  }, {});

  const genreData = Object.keys(genreCounts).map(genre => ({
    name: genre,
    count: genreCounts[genre]
  })).sort((a, b) => b.count - a.count);

  const yearCounts = library.reduce((acc: any, book) => {
    const year = new Date(book.addedDate).getFullYear();
    acc[year] = (acc[year] || 0) + 1;
    return acc;
  }, {});

  const yearData = Object.keys(yearCounts).map(year => ({
    name: year,
    count: yearCounts[year]
  })).sort((a, b) => parseInt(a.name) - parseInt(b.name));

  const authorCounts = library.reduce((acc: any, book) => {
    acc[book.author] = (acc[book.author] || 0) + 1;
    return acc;
  }, {});

  const authorData = Object.keys(authorCounts).map(author => ({
    name: author,
    count: authorCounts[author]
  })).sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="space-y-8 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            <BookIcon size={24} />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-800 block">{library.length}</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Books</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <CheckCircle2 size={24} className="text-emerald-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-800 block">{readCount}</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Read</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
            <TrendingUp size={24} className="text-amber-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-800 block">{unreadCount}</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Unread</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600">
            <FileText size={24} />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-800 block">{pdfCount}</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">PDF Documents</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <PieChartIcon size={18} className="text-indigo-500" />
            Read vs Unread Ratio
          </h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={readData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {readData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <BarChart2 size={18} className="text-indigo-500" />
            Genre Distribution
          </h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} />
                <Bar dataKey="count" fill="#818cf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Calendar size={18} className="text-indigo-500" />
            Books Added Over Time
          </h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={yearData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{r: 6, fill: '#6366f1'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <UserIcon size={18} className="text-indigo-500" />
            Top Authors
          </h3>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {authorData.map((author, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="font-bold text-slate-700">{author.name}</span>
                <span className="bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full text-xs font-black">
                  {author.count} {author.count === 1 ? 'Book' : 'Books'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Import missing icons
import { CheckCircle2, TrendingUp, PieChart as PieChartIcon, BarChart2 } from 'lucide-react';

export default StatsView;
