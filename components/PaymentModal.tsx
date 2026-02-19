
import React, { useState, useEffect, useRef } from 'react';
import { UserTier } from '../lib/usage';
import { supabase } from '../lib/supabase';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (tier: UserTier) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState<'options' | 'checkout' | 'processing'>('options');
  const [selectedTier, setSelectedTier] = useState<{name: UserTier, price: string} | null>(null);
  const [timeLeft, setTimeLeft] = useState(90);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusText, setStatusText] = useState('Menginisialisasi Verifikasi...');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const QRIS_URL = "https://straight-scarlet-uskrprsc4w.edgeone.app"; 
  const ADMIN_WA = "6285591079983";

  useEffect(() => {
    let timer: any;
    if (isVerifying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
        if (timeLeft === 75) setStatusText('Mengunggah bukti ke database...');
        if (timeLeft === 50) setStatusText('Mengecek mutasi masuk...');
        if (timeLeft === 25) setStatusText('Menyiapkan akses premium kamu...');
      }, 1000);
    } else if (timeLeft === 0 && selectedTier) {
      setIsVerifying(false);
      onSuccess(selectedTier.name);
      setStep('options');
      setTimeLeft(90);
    }
    return () => clearInterval(timer);
  }, [isVerifying, timeLeft, selectedTier, onSuccess]);

  if (!isOpen) return null;

  const handleDownloadQR = () => {
    const link = document.createElement('a');
    link.href = QRIS_URL;
    link.download = `QRIS-Az7AI-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleCheckoutSubmit = async () => {
    if (!selectedTier || !selectedFile) {
      alert("Harap unggah bukti transfer terlebih dahulu!");
      return;
    }

    setUploading(true);
    const userJson = localStorage.getItem('app_user');
    if (!userJson) return;
    const user = JSON.parse(userJson);

    try {
      // 1. Upload ke Storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `proofs/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // 2. Ambil Public URL
      const { data: urlData } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(filePath);

      // 3. Simpan ke Database
      await supabase.from('payments').insert([{
        user_id: user.id,
        amount: parseInt(selectedTier.price.replace(/[^0-9]/g, '')),
        tier: selectedTier.name,
        status: 'PENDING',
        proof_url: urlData.publicUrl
      }]);

      // 4. Kirim WA
      const message = encodeURIComponent(`Halo Admin Az7 AI, saya sudah bayar untuk paket ${selectedTier.name}.\nBukti sudah diupload ke sistem.\n\nUser ID: ${user.id}`);
      window.open(`https://wa.me/${ADMIN_WA}?text=${message}`, '_blank');

      setIsVerifying(true);
      setStep('processing');
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/98 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative bg-slate-900 border border-slate-800 w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
          <div>
            <h2 className="text-2xl font-black bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              {step === 'options' ? 'Pilih Paket Premium' : step === 'checkout' ? 'Konfirmasi Pembayaran' : 'Sistem Verifikasi'}
            </h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-slate-800 hover:bg-red-500/20 hover:text-red-500 rounded-2xl flex items-center justify-center transition-all">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="p-8">
          {step === 'options' ? (
            <div className="grid md:grid-cols-3 gap-6">
               <div className="p-6 rounded-[2.5rem] bg-slate-800/20 border border-slate-700/50 hover:border-indigo-500/50 transition-all flex flex-col">
                <span className="text-[10px] font-black text-indigo-400 uppercase mb-2">Paling Hemat</span>
                <h3 className="text-xl font-black text-white">Pro Plan</h3>
                <div className="text-2xl font-black my-2 text-white">Rp 5.000</div>
                <button onClick={() => { setSelectedTier({name: 'PRO', price: 'Rp 5.000'}); setStep('checkout'); }} className="mt-auto w-full py-4 bg-indigo-600 rounded-2xl font-black text-xs uppercase active:scale-95 transition-all">Beli Sekarang</button>
              </div>

              <div className="p-6 rounded-[2.5rem] bg-indigo-600/10 border-2 border-indigo-500 flex flex-col relative scale-105 shadow-2xl">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[8px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">Terpopuler ⭐</div>
                <h3 className="text-xl font-black text-white">The Star ⭐</h3>
                <div className="text-2xl font-black my-2 text-white">Rp 30.000</div>
                <button onClick={() => { setSelectedTier({name: 'STAR', price: 'Rp 30.000'}); setStep('checkout'); }} className="mt-auto w-full py-4 bg-indigo-500 rounded-2xl font-black text-xs uppercase active:scale-95 transition-all">Pilih Star</button>
              </div>

              <div className="p-6 rounded-[2.5rem] bg-slate-800/20 border border-slate-700/50 hover:border-amber-500/50 transition-all flex flex-col">
                <span className="text-[10px] font-black text-amber-500 uppercase mb-2">Unbeatable</span>
                <h3 className="text-xl font-black text-white">Expert 👑</h3>
                <div className="text-2xl font-black my-2 text-white">Rp 110.000</div>
                <button onClick={() => { setSelectedTier({name: 'EXPERT', price: 'Rp 110.000'}); setStep('checkout'); }} className="mt-auto w-full py-4 bg-amber-600 rounded-2xl font-black text-xs uppercase active:scale-95 transition-all">Jadi Expert</button>
              </div>
            </div>
          ) : step === 'checkout' ? (
            <div className="flex flex-col md:flex-row gap-12">
              <div className="w-full md:w-80 space-y-4">
                <div className="bg-white p-3 rounded-[2rem] shadow-2xl relative">
                  <div className="relative w-full overflow-y-auto max-h-[400px] rounded-xl scrollbar-hide">
                    <img src={QRIS_URL} alt="QRIS" className="w-full h-auto" />
                  </div>
                  <button onClick={handleDownloadQR} className="absolute bottom-4 right-4 w-12 h-12 bg-indigo-600 text-white rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 transition-transform">
                    <i className="fas fa-download"></i>
                  </button>
                </div>
                <p className="text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">Scan atau Download QRIS</p>
              </div>

              <div className="flex-1 space-y-6">
                <div>
                  <h3 className="text-3xl font-black text-white mb-2">{selectedTier?.price}</h3>
                  <p className="text-slate-400 font-medium">Paket: <span className="text-indigo-400 font-bold">{selectedTier?.name}</span></p>
                </div>

                <div className="space-y-4">
                  <div className="p-6 bg-slate-800/40 border-2 border-dashed border-slate-700 rounded-3xl group">
                    <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4 flex items-center">
                      <i className="fas fa-upload mr-2 text-indigo-500"></i>
                      Unggah Bukti Transfer:
                    </h4>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full py-10 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${selectedFile ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-700 hover:border-indigo-500'}`}
                    >
                      {selectedFile ? (
                        <>
                          <i className="fas fa-check-circle text-3xl text-emerald-500 mb-2"></i>
                          <span className="text-xs font-bold text-emerald-400">{selectedFile.name}</span>
                        </>
                      ) : (
                        <>
                          <i className="fas fa-camera text-3xl text-slate-600 mb-2 group-hover:text-indigo-500"></i>
                          <span className="text-xs font-bold text-slate-500">Klik untuk pilih foto bukti</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button 
                    onClick={handleCheckoutSubmit}
                    disabled={uploading || !selectedFile}
                    className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-600/20 transition-all flex items-center justify-center disabled:opacity-50"
                  >
                    {uploading ? <i className="fas fa-spinner fa-spin mr-3"></i> : <i className="fas fa-paper-plane mr-3"></i>}
                    {uploading ? 'Sedang Mengunggah...' : 'Kirim & Verifikasi'}
                  </button>
                  <button onClick={() => setStep('options')} className="w-full text-slate-500 text-[10px] font-black uppercase hover:text-white transition-colors">Batal</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center space-y-10">
               <div className="w-20 h-20 bg-indigo-600/10 rounded-full border border-indigo-500/20 flex items-center justify-center mx-auto animate-pulse">
                  <i className="fas fa-shield-check text-4xl text-indigo-500"></i>
               </div>
               <div className="space-y-4">
                  <h3 className="text-3xl font-black text-white">{statusText}</h3>
                  <div className="text-6xl font-mono font-black text-indigo-400 tracking-tighter">{formatTime(timeLeft)}</div>
               </div>
               <div className="max-w-md mx-auto h-2 bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${((90 - timeLeft) / 90) * 100}%` }}></div>
               </div>
               <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">Sistem Validasi Otomatis Sedang Berjalan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
