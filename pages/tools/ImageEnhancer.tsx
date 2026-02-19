
import React, { useState, useEffect } from 'react';
import { enhanceImage } from '../../services/gemini';
import { getUsage, incrementUsage, getSubscription, getLimitForUser, setSubscription, UserTier } from '../../lib/usage';
import PaymentModal from '../../components/PaymentModal';

const ImageEnhancer: React.FC = () => {
  const [original, setOriginal] = useState<string | null>(null);
  const [enhanced, setEnhanced] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [usageCount, setUsageCount] = useState(0);

  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const sub = getSubscription(currentUser.id);
  const dailyLimit = getLimitForUser(currentUser.id, 'image-hd');

  const isLimitReached = usageCount >= dailyLimit;
  const isFreeOrPro = sub.tier === 'FREE' || sub.tier === 'PRO';

  useEffect(() => {
    setUsageCount(getUsage(currentUser.id, 'image-hd'));
  }, [currentUser.id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginal(reader.result as string);
        setEnhanced(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnhance = async () => {
    if (!original) return;
    if (isLimitReached) {
      setShowPayment(true);
      return;
    }

    setLoading(true);
    try {
      const result = await enhanceImage(original);
      setEnhanced(result || null);
      incrementUsage(currentUser.id, 'image-hd');
      setUsageCount(prev => prev + 1);
    } catch (error) {
      alert("AI HD Server sedang sibuk. Silahkan coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = (tier: UserTier) => {
    setSubscription(currentUser.id, tier);
    setShowPayment(false);
    window.location.reload();
  };

  return (
    <div className="max-w-4xl mx-auto relative">
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={handlePaymentSuccess} />
      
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

      <header className="mb-10 text-center">
        <h2 className="text-4xl font-black mb-4 flex items-center justify-center">
          <i className="fas fa-wand-magic-sparkles mr-4 text-purple-500"></i>
          AI HD Enhancer
        </h2>
        <div className="flex items-center justify-center space-x-3">
          <p className="text-slate-400">Restorasi pixel foto rendah jadi kualitas studio.</p>
          <span className="bg-slate-800 text-slate-400 text-[10px] font-bold px-3 py-1 rounded-full border border-slate-700">
            {usageCount} / {dailyLimit === Infinity ? '∞' : dailyLimit}
          </span>
        </div>
      </header>

      {!original ? (
        <div className="border-4 border-dashed border-slate-800 rounded-[3rem] p-16 flex flex-col items-center justify-center hover:border-purple-500 transition-all bg-slate-900/20 relative group">
          <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
          <div className="w-20 h-20 bg-purple-600/10 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <i className="fas fa-image text-4xl text-purple-500"></i>
          </div>
          <h3 className="text-xl font-black">Pilih Foto Kamu</h3>
          <p className="text-slate-500 text-sm">JPG, PNG, WEBP (Max 5MB)</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 aspect-square flex items-center justify-center">
              <img src={original} alt="Original" className="max-h-full object-contain" />
              <button onClick={() => setOriginal(null)} className="absolute top-4 right-4 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center"><i className="fas fa-times"></i></button>
            </div>
            <button onClick={handleEnhance} disabled={loading} className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black text-lg transition-all shadow-xl active:scale-95">
              {loading ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-wand-sparkles mr-2"></i>}
              {loading ? "Memproses..." : "Enhance ke HD"}
            </button>
          </div>
          <div className="space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 aspect-square flex items-center justify-center">
              {enhanced ? <img src={enhanced} alt="HD" className="max-h-full object-contain" /> : <div className="text-slate-700 text-sm italic">HD version will appear here...</div>}
            </div>
            {enhanced && (
              <button onClick={() => { const a = document.createElement('a'); a.href = enhanced; a.download = '7even-hd.png'; a.click(); }} className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-lg shadow-xl active:scale-95">
                <i className="fas fa-download mr-2"></i> Download HD
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageEnhancer;
