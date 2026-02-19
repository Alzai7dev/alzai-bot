
import React, { useState, useEffect } from 'react';
import { summarizeText } from '../../services/gemini';
import { getSubscription, getUsage, incrementUsage, getLimitForUser } from '../../lib/usage';
import PaymentModal from '../../components/PaymentModal';

const Summarizer: React.FC = () => {
  const [input, setInput] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [usageCount, setUsageCount] = useState(0);

  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const sub = getSubscription(currentUser.id);
  const dailyLimit = getLimitForUser(currentUser.id, 'summarizer');

  const isLimitReached = usageCount >= dailyLimit;
  const isFreeOrPro = sub.tier === 'FREE' || sub.tier === 'PRO';

  useEffect(() => {
    setUsageCount(getUsage(currentUser.id, 'summarizer'));
  }, [currentUser.id]);

  const handleSummarize = async () => {
    if (!input.trim()) return;
    if (isLimitReached) {
      setShowPayment(true);
      return;
    }

    setLoading(true);
    try {
      const result = await summarizeText(input);
      setSummary(result || "Could not generate summary.");
      incrementUsage(currentUser.id, 'summarizer');
      setUsageCount(prev => prev + 1);
    } catch (error) {
      alert("AI limit reached or busy.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 relative">
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={() => window.location.reload()} />
      
      {isLimitReached && isFreeOrPro && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md rounded-[3rem] p-6 text-center">
           <div className="max-w-md bg-slate-900 p-10 rounded-[2.5rem] border border-slate-800 shadow-2xl">
             <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-lock text-2xl text-amber-500"></i>
             </div>
             <p className="text-slate-200 mb-8 font-bold">Silahkan upgrade ke versi yang lebih baik untuk pengalaman yang terbaik.</p>
             <button onClick={() => setShowPayment(true)} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black">
                Upgrade Sekarang
             </button>
           </div>
        </div>
      )}

      <header>
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-black mb-2 flex items-center">
              <i className="fas fa-file-lines mr-4 text-amber-500"></i>
              AI Text Summarizer
            </h2>
            <p className="text-slate-400">Ringkas artikel atau dokumen panjang jadi teks singkat berkualitas.</p>
          </div>
          <div className="px-3 py-1 bg-slate-800 rounded-full border border-slate-700 text-[10px] font-black uppercase text-slate-400">
             Usage: {usageCount} / {dailyLimit === Infinity ? '∞' : dailyLimit}
          </div>
        </div>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Teks Asli</label>
          <textarea className="w-full h-[350px] bg-slate-900/60 border border-slate-700 p-5 rounded-3xl focus:ring-1 focus:ring-amber-500 outline-none resize-none text-slate-300 leading-relaxed" placeholder="Paste teks di sini..." value={input} onChange={(e) => setInput(e.target.value)} />
          <button onClick={handleSummarize} disabled={loading || !input.trim()} className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-amber-600/20 active:scale-95">
            {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-magic mr-2"></i>}
            {loading ? "Meringkas..." : "Mulai Ringkas"}
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Hasil AI</label>
            {summary && <button onClick={() => { navigator.clipboard.writeText(summary); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="text-[10px] font-black px-3 py-1 bg-slate-800 rounded-full text-slate-400 hover:text-white">{copied ? 'Copied!' : 'Copy Result'}</button>}
          </div>
          <div className="w-full h-[350px] bg-slate-950/60 border border-slate-700 p-6 rounded-3xl overflow-y-auto">
            {summary ? <p className="text-slate-200 leading-relaxed whitespace-pre-wrap text-sm">{summary}</p> : <div className="h-full flex items-center justify-center text-slate-700 text-sm italic">Hasil akan muncul di sini...</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Summarizer;
