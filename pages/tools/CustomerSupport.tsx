
import React from 'react';

const CustomerSupport: React.FC = () => {
  // ==========================================
  // GANTI NOMOR WA DI BAWAH INI (whatsappNumber)
  // Pastikan pakai kode negara tanpa '+' atau '0'. Contoh: 628xxx
  // ==========================================
  const whatsappNumber = "6285591079983"; 
  const emailAdmin = "alzaidev7@gmail.com";

  const handleWA = () => {
    window.open(`https://wa.me/${whatsappNumber}?text=Halo%20Admin%20Az7%20AI,%20saya%20butuh%20bantuan%20terkait...`, '_blank');
  };

  const handleEmail = () => {
    window.location.href = `mailto:${emailAdmin}?subject=Bantuan%20Az7%20AI`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-slate-900/60 p-8 md:p-12 rounded-[3rem] border border-slate-800 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        
        <header className="relative z-10 text-center mb-12">
          <div className="w-20 h-20 bg-emerald-600/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 shadow-xl shadow-emerald-500/10">
            <i className="fas fa-headset text-4xl text-emerald-500"></i>
          </div>
          <h2 className="text-4xl font-black text-white mb-4">Pusat Bantuan Az7 AI</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Ada kendala pembayaran, bug sistem, atau sekadar ingin bertanya? 
            Tim support kami siap membantu kamu kapan saja.
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6 relative z-10">
          {/* WhatsApp Card */}
          <button 
            onClick={handleWA}
            className="group flex flex-col items-center p-8 bg-emerald-600/5 border border-emerald-500/20 rounded-[2.5rem] hover:bg-emerald-600/10 hover:border-emerald-500/50 transition-all text-center active:scale-95"
          >
            <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20 group-hover:rotate-12 transition-transform">
              <i className="fab fa-whatsapp text-3xl text-white"></i>
            </div>
            <h3 className="text-xl font-black mb-2">WhatsApp Admin</h3>
            <p className="text-sm text-slate-500 mb-6">Respon sangat cepat (9:00 am - 9:00 pm)</p>
            <span className="px-6 py-2 bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest rounded-full">Hubungi Sekarang</span>
          </button>

          {/* Email Card */}
          <button 
            onClick={handleEmail}
            className="group flex flex-col items-center p-8 bg-blue-600/5 border border-blue-500/20 rounded-[2.5rem] hover:bg-blue-600/10 hover:border-blue-500/50 transition-all text-center active:scale-95"
          >
            <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20 group-hover:-rotate-12 transition-transform">
              <i className="fas fa-envelope text-3xl text-white"></i>
            </div>
            <h3 className="text-xl font-black mb-2">Email Support</h3>
            <p className="text-sm text-slate-500 mb-6">Cocok untuk laporan teknis & bisnis</p>
            <span className="px-6 py-2 bg-blue-500/20 text-blue-400 text-xs font-black uppercase tracking-widest rounded-full">Kirim Pesan</span>
          </button>
        </div>

        <div className="mt-12 pt-12 border-t border-slate-800 relative z-10 text-center">
          <h4 className="text-xs font-black uppercase tracking-[0.3em] text-slate-600 mb-8">Pertanyaan Umum (FAQ)</h4>
          <div className="space-y-4 max-w-2xl mx-auto text-left">
            <div className="p-5 bg-slate-800/20 border border-slate-800 rounded-2xl">
              <h5 className="font-bold text-sm text-slate-200 mb-1">Kenapa tier premium saya belum aktif?</h5>
              <p className="text-xs text-slate-500 leading-relaxed">Pastikan kamu sudah klik tombol "Saya Sudah Bayar". Jika dalam 15 menit belum aktif, hubungi admin via WA dengan bukti screenshot transfer.</p>
            </div>
            <div className="p-5 bg-slate-800/20 border border-slate-800 rounded-2xl">
              <h5 className="font-bold text-sm text-slate-200 mb-1">Apakah saldo bisa di-refund?</h5>
              <p className="text-xs text-slate-500 leading-relaxed">Pembayaran bersifat final karena akses langsung diberikan setelah konfirmasi. Namun, kami bisa membantu migrasi akun jika diperlukan.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-[10px] font-bold text-slate-700 uppercase tracking-widest">
           Az7 AI Support Center &bull; Powered by Alzai7 Tech
        </div>
      </div>
    </div>
  );
};

export default CustomerSupport;
