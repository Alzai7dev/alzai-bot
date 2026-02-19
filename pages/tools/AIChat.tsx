
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { getSubscription, incrementUsage, getUsage, getLimitForUser, canGenerateImages } from '../../lib/usage';
import { getAppLanguage, LANGUAGES } from '../../lib/languages';
import PaymentModal from '../../components/PaymentModal';

interface Message {
  role: 'user' | 'bot';
  text: string;
  image?: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

const AIChat: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const sub = getSubscription(currentUser.id);
  const limit = getLimitForUser(currentUser.id, 'ai-chat');
  const usage = getUsage(currentUser.id, 'ai-chat');

  const appLang = getAppLanguage();
  const langName = LANGUAGES.find(l => l.code === appLang)?.name || 'Indonesian';

  useEffect(() => {
    const saved = localStorage.getItem(`ai_sessions_${currentUser.id}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      if (parsed.length > 0) setCurrentSessionId(parsed[0].id);
    } else {
      createNewSession();
    }
  }, [currentUser.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId, loading]);

  const saveSessions = (newSessions: ChatSession[]) => {
    setSessions(newSessions);
    localStorage.setItem(`ai_sessions_${currentUser.id}`, JSON.stringify(newSessions));
  };

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Math.random().toString(36).substring(7),
      title: 'Obrolan Baru',
      messages: [],
      updatedAt: Date.now()
    };
    const updated = [newSession, ...sessions];
    saveSessions(updated);
    setCurrentSessionId(newSession.id);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    saveSessions(filtered);
    if (currentSessionId === id) {
      if (filtered.length > 0) setCurrentSessionId(filtered[0].id);
      else createNewSession();
    }
  };

  const handleRename = () => {
    if (!editingTitle || !newTitle.trim()) return;
    const updated = sessions.map(s => s.id === editingTitle ? { ...s, title: newTitle } : s);
    saveSessions(updated);
    setEditingTitle(null);
  };

  const handleSend = async () => {
    if (!input.trim() && !imageFile) return;
    if (isLimitReached && isFreeOrPro) { setShowPayment(true); return; }

    const currentMsg = input;
    const currentImg = imageFile;
    const userMsg: Message = { role: 'user', text: currentMsg, image: currentImg || undefined };
    
    const currentSess = sessions.find(s => s.id === currentSessionId);
    if (!currentSess) return;

    const updatedMessages = [...currentSess.messages, userMsg];
    const updatedSessions = sessions.map(s => {
      if (s.id === currentSessionId) {
        return { 
          ...s, 
          messages: updatedMessages,
          updatedAt: Date.now(),
          title: s.messages.length === 0 ? (currentMsg.substring(0, 30) || 'Analisa Gambar') : s.title
        };
      }
      return s;
    });
    setSessions(updatedSessions);
    setInput('');
    setImageFile(null);
    setLoading(true);

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      let botMsg: Message;
      const isAskingForImage = /generate|create|buatkan gambar|draw/i.test(currentMsg);
      
      if (isAskingForImage && canGenerateImages(sub.tier)) {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: currentMsg }] },
        });
        botMsg = { role: 'bot', text: "Gambar berhasil dibuat!" };
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) { botMsg.image = `data:image/png;base64,${part.inlineData.data}`; break; }
        }
      } else {
        const promptText = `SYSTEM INSTRUCTION: ALWAYS RESPOND IN ${langName.toUpperCase()}. User: ${currentMsg || "Analyze this image"}`;
        const parts: any[] = [{ text: promptText }];
        if (currentImg) {
          parts.push({ inlineData: { mimeType: 'image/jpeg', data: currentImg.split(',')[1] } });
        }

        const modelToUse = currentImg ? 'gemini-2.5-flash-image' : 'gemini-3-flash-preview';

        const result = await ai.models.generateContent({
          model: modelToUse,
          contents: { parts }
        });
        
        botMsg = { role: 'bot', text: result.text || "Maaf, Az7 AI sedang sibuk." };
      }

      const finalSessions: ChatSession[] = updatedSessions.map(s => {
        if (s.id === currentSessionId) return { ...s, messages: [...s.messages, botMsg] };
        return s;
      });
      saveSessions(finalSessions);
      incrementUsage(currentUser.id, 'ai-chat');
    } catch (e) {
      console.error(e);
      const errSessions: ChatSession[] = updatedSessions.map(s => {
        if (s.id === currentSessionId) return { ...s, messages: [...s.messages, { role: 'bot' as const, text: "Gagal memproses pesan. Silahkan coba lagi." }] };
        return s;
      });
      setSessions(errSessions);
    } finally {
      setLoading(false);
    }
  };

  const isLimitReached = usage >= limit;
  const isFreeOrPro = sub.tier === 'FREE' || sub.tier === 'PRO';

  const startVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser Anda tidak mendukung Input Suara.");
    const recognition = new SpeechRecognition();
    recognition.lang = appLang === 'id' ? 'id-ID' : 'en-US';
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (event: any) => setInput(event.results[0][0].transcript);
    recognition.start();
  };

  return (
    <div className="max-w-6xl mx-auto h-[80vh] flex bg-slate-900/60 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl relative">
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={() => window.location.reload()} />
      
      <aside className="w-72 border-r border-slate-800 flex flex-col bg-slate-950/40 hidden md:flex">
        <div className="p-6">
          <button onClick={createNewSession} className="w-full py-4 bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-lg">
            <i className="fas fa-plus mr-2"></i> Obrolan Baru
          </button>
        </div>
        <div className="flex-grow overflow-y-auto px-4 space-y-2 pb-6 scrollbar-hide">
          {sessions.map(s => (
            <div key={s.id} onClick={() => setCurrentSessionId(s.id)} className={`group flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all ${currentSessionId === s.id ? 'bg-indigo-600 text-white shadow-xl translate-x-1' : 'hover:bg-slate-800 text-slate-500'}`}>
              <div className="flex items-center space-x-3 overflow-hidden">
                <i className={`fas ${currentSessionId === s.id ? 'fa-message' : 'fa-comment-dots'} opacity-50`}></i>
                {editingTitle === s.id ? (
                  <input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} onBlur={handleRename} onKeyDown={e => e.key === 'Enter' && handleRename()} className="bg-transparent text-xs font-bold outline-none border-b border-white/30" />
                ) : (
                  <span className="text-xs font-bold truncate">{s.title}</span>
                )}
              </div>
              <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={(e) => { e.stopPropagation(); setEditingTitle(s.id); setNewTitle(s.title); }} className="hover:text-indigo-200">
                  <i className="fas fa-pen text-[9px]"></i>
                </button>
                <button onClick={(e) => deleteSession(s.id, e)} className="hover:text-red-400">
                  <i className="fas fa-trash text-[9px]"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <div className="flex-grow flex flex-col">
        <header className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
          <div>
            <h2 className="text-xl font-black text-white">{sessions.find(s => s.id === currentSessionId)?.title || 'Az7 AI Chat'}</h2>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">
              Limit: {usage}/{limit === Infinity ? '∞' : limit} • {langName}
            </p>
          </div>
          <div className="w-10 h-10 bg-indigo-600/10 rounded-xl flex items-center justify-center border border-indigo-500/20">
            <i className="fas fa-robot text-indigo-500"></i>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-hide bg-slate-900/20">
          {sessions.find(s => s.id === currentSessionId)?.messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`relative max-w-[85%] rounded-[1.5rem] p-5 shadow-xl animate-in fade-in slide-in-from-bottom-2 ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none'}`}>
                {m.image && <img src={m.image} className="rounded-xl mb-3 max-w-full h-auto border border-white/10 shadow-lg" />}
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center space-x-3 p-4 bg-indigo-600/5 rounded-2xl border border-indigo-500/10 w-fit animate-pulse">
              <i className="fas fa-brain text-indigo-500"></i>
              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Az7 AI Thinking...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-6 bg-slate-950/80 border-t border-slate-800 space-y-4">
          {imageFile && (
            <div className="flex items-center space-x-3 bg-slate-900 p-3 rounded-2xl border border-indigo-500/30 w-fit">
              <img src={imageFile} className="w-12 h-12 rounded-lg object-cover border border-white/10" />
              <div className="text-xs">
                <p className="text-white font-bold">Gambar terlampir</p>
                <button onClick={() => setImageFile(null)} className="text-red-400 font-black uppercase text-[10px]">Hapus</button>
              </div>
            </div>
          )}
          <div className="flex items-center space-x-3">
            <label className="w-14 h-14 flex items-center justify-center bg-slate-900 rounded-2xl cursor-pointer hover:bg-slate-800 transition-all border border-slate-800">
              <i className="fas fa-image text-slate-500"></i>
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f){ const r = new FileReader(); r.onloadend = () => setImageFile(r.result as string); r.readAsDataURL(f); } }} className="hidden" />
            </label>
            <button onClick={startVoice} className={`w-14 h-14 flex items-center justify-center rounded-2xl transition-all border ${isRecording ? 'bg-red-500 border-red-400 animate-pulse text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-white'}`}>
              <i className="fas fa-microphone"></i>
            </button>
            <div className="flex-grow relative">
              <input 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                onKeyPress={(e) => e.key === 'Enter' && handleSend()} 
                className="w-full bg-slate-900 border border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all shadow-inner" 
                placeholder="Tanyakan apa saja..." 
              />
            </div>
            <button onClick={handleSend} disabled={loading} className="w-14 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-600/20 active:scale-90 transition-all disabled:opacity-50">
              <i className="fas fa-paper-plane text-white"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
