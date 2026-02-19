
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { getSubscription, incrementUsage, getUsage, getLimitForUser } from '../../lib/usage';
import PaymentModal from '../../components/PaymentModal';
import { LANGUAGES } from '../../lib/languages';

const Translator: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('en');
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const limit = getLimitForUser(currentUser.id, 'translator');
  const usage = getUsage(currentUser.id, 'translator');

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    
    setLoading(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const src = sourceLang === 'auto' ? 'detect automatically' : LANGUAGES.find(l => l.code === sourceLang)?.name;
      const dest = LANGUAGES.find(l => l.code === targetLang)?.name;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Translate the following text from ${src} to ${dest}. Only provide the translated string without any preamble or quotes.\n\nText: ${inputText}`,
      });

      setOutputText(response.text || "Terjemahan gagal.");
      incrementUsage(currentUser.id, 'translator');
    } catch (e) {
      console.error(e);
      setOutputText("Maaf, terjadi kendala saat menerjemahkan.");
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === 'auto') return;
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    setInputText(outputText);
    setOutputText('');
  };

  return (
    <div className="max-w-5xl mx-auto">
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={() => window.location.reload()} />
      
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black mb-2 flex items-center">
            <i className="fas fa-language mr-4 text-pink-500"></i>
            Az7 AI Translator
          </h2>
          <p className="text-slate-400">Terjemahan pintar berbasis AI (Bebas Limit untuk semua).</p>
        </div>
      </header>

      <div className="bg-slate-900/40 p-1 rounded-[2.5rem] border border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex flex-col md:flex-row border-b border-slate-800">
          <div className="flex-1 p-4 flex items-center space-x-4">
            <select 
              value={sourceLang} 
              onChange={(e) => setSourceLang(e.target.value)}
              className="bg-transparent text-sm font-bold outline-none text-slate-300 w-full"
            >
              <option value="auto">Deteksi Otomatis</option>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
          <button onClick={swapLanguages} className="p-4 text-slate-500 hover:text-white transition-colors bg-slate-800/20 md:bg-transparent">
            <i className="fas fa-right-left"></i>
          </button>
          <div className="flex-1 p-4 flex items-center space-x-4">
            <select 
              value={targetLang} 
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-transparent text-sm font-bold outline-none text-pink-400 w-full"
            >
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row min-h-[300px]">
          <div className="flex-1 p-8 border-b md:border-b-0 md:border-r border-slate-800">
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Masukkan teks yang ingin diterjemahkan..."
              className="w-full h-full bg-transparent outline-none resize-none text-lg leading-relaxed placeholder:text-slate-700 font-medium"
            />
          </div>
          <div className="flex-1 p-8 bg-black/20">
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                <div className="h-4 bg-slate-800 rounded w-2/3"></div>
              </div>
            ) : (
              <p className="text-lg leading-relaxed text-slate-300 whitespace-pre-wrap">
                {outputText || <span className="text-slate-800 italic">Hasil akan muncul di sini...</span>}
              </p>
            )}
          </div>
        </div>

        <div className="p-6 bg-slate-950/40 flex justify-between items-center">
           <div className="text-[10px] font-black uppercase text-slate-600 tracking-[0.2em]">Powered by Gemini 3 Flash</div>
           <div className="flex space-x-4">
              {outputText && (
                <button onClick={() => { navigator.clipboard.writeText(outputText); alert("Berhasil disalin!"); }} className="p-4 bg-slate-800 text-slate-400 hover:text-white rounded-2xl transition-all">
                  <i className="fas fa-copy"></i>
                </button>
              )}
              <button 
                onClick={handleTranslate}
                disabled={loading || !inputText.trim()}
                className="px-10 py-4 bg-pink-600 hover:bg-pink-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-pink-600/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {loading ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-wand-magic-sparkles mr-2"></i>}
                Translate
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Translator;
