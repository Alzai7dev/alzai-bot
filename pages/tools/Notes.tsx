
import React, { useState, useEffect } from 'react';
import { getUsage, incrementUsage, getLimitForUser, getSubscription } from '../../lib/usage';
import PaymentModal from '../../components/PaymentModal';

interface Note {
  id: string;
  title: string;
  content: string;
  date: number;
}

const Notes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [usageCount, setUsageCount] = useState(0);

  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const sub = getSubscription(currentUser.id);
  const dailyLimit = getLimitForUser(currentUser.id, 'notes');

  useEffect(() => {
    const savedNotes = localStorage.getItem(`notes_${currentUser.id}`);
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    setUsageCount(getUsage(currentUser.id, 'notes'));
  }, [currentUser.id]);

  const saveNotesToLocal = (newNotes: Note[]) => {
    setNotes(newNotes);
    localStorage.setItem(`notes_${currentUser.id}`, JSON.stringify(newNotes));
  };

  const handleAddNote = () => {
    if (!title.trim() && !content.trim()) return;

    if (usageCount >= dailyLimit) {
      setShowPayment(true);
      return;
    }

    const newNote: Note = {
      id: Math.random().toString(36).substring(7),
      title: title || 'Untitled Note',
      content,
      date: Date.now()
    };

    saveNotesToLocal([newNote, ...notes]);
    setTitle('');
    setContent('');
    incrementUsage(currentUser.id, 'notes');
    setUsageCount(prev => prev + 1);
  };

  const handleDelete = (id: string) => {
    saveNotesToLocal(notes.filter(n => n.id !== id));
  };

  const copyNote = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Note copied!');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={() => window.location.reload()} />
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black mb-2 flex items-center">
            <i className="fas fa-note-sticky mr-4 text-cyan-400"></i>
            Az7 Notes
          </h2>
          <p className="text-slate-500">Simpan ide dan pikiranmu dengan aman.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2 text-xs font-black uppercase tracking-widest text-slate-400">
          Daily Creation: {usageCount} / {dailyLimit === Infinity ? '∞' : dailyLimit}
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Editor */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900/60 p-6 rounded-[2rem] border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Editor</h3>
            <input 
              type="text" 
              placeholder="Judul Catatan..." 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl focus:ring-1 focus:ring-cyan-500 outline-none text-sm font-bold"
            />
            <textarea 
              placeholder="Tulis sesuatu yang hebat..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl focus:ring-1 focus:ring-cyan-500 outline-none h-64 resize-none text-sm leading-relaxed"
            />
            <button 
              onClick={handleAddNote}
              className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-black transition-all shadow-lg shadow-cyan-600/20 active:scale-95 flex items-center justify-center"
            >
              <i className="fas fa-plus mr-2"></i>
              Simpan Catatan
            </button>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">My Notes</h3>
          {notes.length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-slate-800 rounded-[2.5rem]">
              <i className="fas fa-ghost text-4xl text-slate-700 mb-4"></i>
              <p className="text-slate-500 italic">Belum ada catatan. Mulai tulis ide pertamamu!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {notes.map(note => (
                <div key={note.id} className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-[2rem] group hover:border-cyan-500/50 transition-all flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-black text-cyan-400 line-clamp-1">{note.title}</h4>
                    <span className="text-[10px] text-slate-600 font-bold">{new Date(note.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-4 flex-grow mb-6 leading-relaxed">{note.content}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-700/50">
                    <button onClick={() => copyNote(note.content)} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">
                      <i className="fas fa-copy mr-1"></i> Copy
                    </button>
                    <button onClick={() => handleDelete(note.id)} className="text-[10px] font-black uppercase tracking-widest text-red-500/70 hover:text-red-400 transition-colors">
                      <i className="fas fa-trash mr-1"></i> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;
