
import React from 'react';
import { Book } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface Props {
  library: Book[];
}

const StatsView: React.FC<Props> = ({ library }) => {
  if (library.length === 0) {
    return <div className="text-center py-20 text-slate-400">Add books to see statistics.</div>;
  }

  const readCount = library.filter(b => b.readStatus === 'Read').length;
  const unreadCount = library.length - readCount;
  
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

  const decadeCounts = library.reduce((acc: any, book) => {
    const decade = Math.floor(book.publicationYear / 10) * 10;
    acc[decade] = (acc[decade] || 0) + 1;
    return acc;
  }, {});

  const decadeData = Object.keys(decadeCounts).map(decade => ({
    name: `${decade}s`,
    count: decadeCounts[decade]
  })).sort((a, b) => parseInt(a.name) - parseInt(b.name));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-indigo-600 mb-1">{library.length}</span>
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Total Books</span>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-emerald-500 mb-1">{readCount}</span>
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Read</span>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold text-amber-500 mb-1">{unreadCount}</span>
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Unread</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Read vs Unread Ratio</h3>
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
          <h3 className="text-lg font-bold text-slate-800 mb-6">Genre Distribution</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} />
                <Bar dataKey="count" fill="#818cf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsView;
