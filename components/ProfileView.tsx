
import React, { useState } from 'react';
import { User, Book } from '../types';
import { User as UserIcon, BookOpen, CheckCircle2, Award, TrendingUp, Calendar, Edit2, Save, X, Trash2, Key, Mail, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  user: User;
  library: Book[];
  onUpdateUser: (updates: Partial<User>) => void;
  onDeleteAccount: () => void;
}

const ProfileView: React.FC<Props> = ({ user, library, onUpdateUser, onDeleteAccount }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    email: user.email || '',
    username: user.username
  });
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const readBooks = library.filter(b => b.readStatus === 'Read');
  const totalBooks = library.length;
  const completionRate = totalBooks > 0 ? Math.round((readBooks.length / totalBooks) * 100) : 0;

  const stats = [
    { label: 'Total Books', value: totalBooks, icon: <BookOpen className="text-indigo-500" /> },
    { label: 'Completed', value: readBooks.length, icon: <CheckCircle2 className="text-emerald-500" /> },
    { label: 'Completion Rate', value: `${completionRate}%`, icon: <TrendingUp className="text-amber-500" /> },
    { label: 'Achievements', value: Math.floor(readBooks.length / 5), icon: <Award className="text-purple-500" /> },
  ];

  const handleSaveProfile = () => {
    onUpdateUser(editForm);
    setIsEditing(false);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      alert('New passwords do not match!');
      return;
    }
    if (passwords.current !== user.password) {
      alert('Current password is incorrect!');
      return;
    }
    onUpdateUser({ password: passwords.new });
    setShowPasswordChange(false);
    setPasswords({ current: '', new: '', confirm: '' });
    alert('Password updated successfully!');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ profilePicture: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none">
          <UserIcon size={300} />
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="relative group">
            <div className="w-32 h-32 gradient-bg rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-200 overflow-hidden">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon size={64} />
              )}
            </div>
            <label className="absolute bottom-0 right-0 p-2 bg-white rounded-xl shadow-lg border border-slate-100 cursor-pointer hover:scale-110 transition-transform">
              <Camera size={16} className="text-indigo-600" />
              <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
            </label>
          </div>

          <div className="text-center md:text-left flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
              {isEditing ? (
                <input 
                  type="text" 
                  value={editForm.username}
                  onChange={e => setEditForm({...editForm, username: e.target.value})}
                  className="text-3xl font-black text-slate-800 bg-slate-50 border-b-2 border-indigo-500 focus:outline-none px-2 py-1 rounded-t-lg"
                />
              ) : (
                <h2 className="text-4xl font-black text-slate-800">{user.username}</h2>
              )}
              
              <div className="flex gap-2 justify-center md:justify-start">
                {isEditing ? (
                  <>
                    <button onClick={handleSaveProfile} className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors">
                      <Save size={18} />
                    </button>
                    <button onClick={() => setIsEditing(false)} className="p-2 bg-slate-200 text-slate-600 rounded-xl hover:bg-slate-300 transition-colors">
                      <X size={18} />
                    </button>
                  </>
                ) : (
                  <button onClick={() => setIsEditing(true)} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors">
                    <Edit2 size={18} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-slate-500 font-bold uppercase tracking-widest text-sm flex items-center justify-center md:justify-start gap-2">
                <Calendar size={16} />
                Member since {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
              <div className="flex items-center justify-center md:justify-start gap-2 text-slate-400">
                <Mail size={14} />
                {isEditing ? (
                  <input 
                    type="email" 
                    value={editForm.email}
                    placeholder="Add your email"
                    onChange={e => setEditForm({...editForm, email: e.target.value})}
                    className="text-sm font-medium bg-transparent border-b border-slate-200 focus:border-indigo-400 focus:outline-none"
                  />
                ) : (
                  <span className="text-sm font-medium">{user.email || 'No email set'}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 relative z-10">
          {stats.map((stat, i) => (
            <div key={i} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm mb-4">
                {stat.icon}
              </div>
              <span className="text-2xl font-black text-slate-800 block">{stat.value}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
            <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-3">
              <Award className="text-amber-500" />
              Reading Milestones
            </h3>
            <div className="space-y-4">
              {[
                { title: 'Early Bird', desc: 'Added your first 5 books', achieved: totalBooks >= 5 },
                { title: 'Dedicated Reader', desc: 'Completed 10 books', achieved: readBooks.length >= 10 },
                { title: 'Librarian', desc: 'Created 3 reading paths', achieved: (user.collections?.length || 0) >= 3 },
                { title: 'AI Explorer', desc: 'Generated 20 AI insights', achieved: library.filter(b => b.aiInsight).length >= 20 },
              ].map((m, i) => (
                <div key={i} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${m.achieved ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100 opacity-50'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${m.achieved ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{m.title}</h4>
                    <p className="text-xs text-slate-500 font-medium">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
            <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-3">
              <Key className="text-indigo-500" />
              Account Security
            </h3>
            <div className="space-y-4">
              <button 
                onClick={() => setShowPasswordChange(!showPasswordChange)}
                className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-all font-bold text-slate-700"
              >
                Change Password
                <Edit2 size={16} />
              </button>

              <AnimatePresence>
                {showPasswordChange && (
                  <motion.form 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    onSubmit={handlePasswordChange}
                    className="space-y-4 overflow-hidden"
                  >
                    <input 
                      type="password" 
                      placeholder="Current Password"
                      required
                      value={passwords.current}
                      onChange={e => setPasswords({...passwords, current: e.target.value})}
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input 
                      type="password" 
                      placeholder="New Password"
                      required
                      value={passwords.new}
                      onChange={e => setPasswords({...passwords, new: e.target.value})}
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input 
                      type="password" 
                      placeholder="Confirm New Password"
                      required
                      value={passwords.confirm}
                      onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all">
                      Update Password
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              <button 
                onClick={onDeleteAccount}
                className="w-full flex items-center justify-between p-4 bg-rose-50 rounded-2xl border border-rose-100 hover:bg-rose-100 transition-all font-bold text-rose-600"
              >
                Delete Account
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
          <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-3">
            <TrendingUp className="text-indigo-500" />
            Recent Activity
          </h3>
          <div className="space-y-6">
            {library.slice(0, 10).map((book, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-indigo-400" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">
                    Added <span className="text-indigo-600">"{book.title}"</span> to library
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    {new Date(book.addedDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
            {library.length === 0 && (
              <p className="text-center text-slate-400 py-10">No recent activity to show.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
