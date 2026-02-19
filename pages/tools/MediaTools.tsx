
import React, { useState, useEffect } from 'react';

interface APIConfig {
  tiktokKey: string;
  youtubeKey: string;
  fbIgKey: string;
}

const MediaTools: React.FC = () => {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'downloader' | 'settings'>('downloader');
  const [downloadLink, setDownloadLink] = useState<string | null>(null);
  const [apiConfig, setApiConfig] = useState<APIConfig>({
    tiktokKey: '',
    youtubeKey: '',
    fbIgKey: '',
  });

  // Load API Keys from LocalStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('az7_media_api_config');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);
      setApiConfig({
        tiktokKey: parsed.tiktokKey || '',
        youtubeKey: parsed.youtubeKey || '',
        fbIgKey: parsed.fbIgKey || '',
      });
    }
  }, []);

  const saveConfig = () => {
    localStorage.setItem('az7_media_api_config', JSON.stringify(apiConfig));
    alert("🚀 Konfigurasi RapidAPI Berhasil Disimpan!");
  };

  const handleDownload = async (platform: 'tt' | 'yt' | 'fbig') => {
    if (!url) return alert("Harap masukkan link video terlebih dahulu!");
    
    const key = platform === 'tt' ? apiConfig.tiktokKey : platform === 'yt' ? apiConfig.youtubeKey : apiConfig.fbIgKey;
    if (!key) return alert(`API Key untuk ${platform.toUpperCase()} belum diatur! Buka tab Settings.`);

    setLoading(true);
    setDownloadLink(null);
    setStatus(`Sedang memproses permintaan ${platform.toUpperCase()}...`);

    try {
      // Definisi endpoint RapidAPI yang umum digunakan
      let endpoint = '';
      let host = '';
      
      if (platform === 'tt') {
        endpoint = `https://tiktok-video-no-watermark2.p.rapidapi.com/?url=${encodeURIComponent(url)}`;
        host = 'tiktok-video-no-watermark2.p.rapidapi.com';
      } else if (platform === 'yt') {
        // Asumsi menggunakan YouTube MP3/MP4 Downloader dari RapidAPI
        endpoint = `https://youtube-mp36.p.rapidapi.com/dl?id=${url.split('v=')[1]?.split('&')[0] || url}`;
        host = 'youtube-mp36.p.rapidapi.com';
      } else {
        endpoint = `https://instagram-downloader-download-instagram-videos-stories.p.rapidapi.com/index?url=${encodeURIComponent(url)}`;
        host = 'instagram-downloader-download-instagram-videos-stories.p.rapidapi.com';
      }

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': '750a3b1e1bmshb670e6ef0ae8318p1a06cejsn4e2d6e6c5eb9',
          'X-RapidAPI-Host': "http://youtube-media-downloader.p.rapidapi.com/"
        }
      });

      const data = await response.json();

      // Logika ekstraksi link hasil (bervariasi tergantung API yang dipilih di RapidAPI)
      // Kita coba cari properti link yang umum dikembalikan oleh API downloader
      const finalUrl = data.link || data.url || data.dlink || (data.data && data.data.play);

      if (finalUrl) {
        setStatus("Selesai! File siap diunduh.");
        setDownloadLink(finalUrl);
      } else {
        throw new Error(data.msg || "Gagal mendapatkan link download. Pastikan link valid dan API Key aktif.");
      }
    } catch (error: any) {
      setStatus(`Gagal: ${error.message}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-slate-900/60 p-8 md:p-12 rounded-[3.5rem] border border-slate-800 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none"></div>
        
        {/* Tab Navigation */}
        <header className="text-center mb-12 relative z-10">
          <div className="flex justify-center mb-8">
            <div className="p-1.5 bg-slate-950/80 rounded-[2rem] border border-slate-800 flex shadow-inner">
              <button 
                onClick={() => setActiveTab('downloader')} 
                className={`px-10 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center ${activeTab === 'downloader' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-500 hover:text-white'}`}
              >
                <i className="fas fa-cloud-arrow-down mr-2"></i> Downloader
              </button>
              <button 
                onClick={() => setActiveTab('settings')} 
                className={`px-10 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center ${activeTab === 'settings' ? 'bg-amber-600 text-white shadow-xl shadow-amber-600/20' : 'text-slate-500 hover:text-white'}`}
              >
                <i className="fas fa-key mr-2"></i> RapidAPI Key
              </button>
            </div>
          </div>
          <h2 className="text-5xl font-black text-white tracking-tighter">
            {activeTab === 'downloader' ? 'Az7 Media Engine' : 'RapidAPI Center'}
          </h2>
          <p className="text-slate-500 text-sm mt-3 font-medium max-w-lg mx-auto leading-relaxed">
            {activeTab === 'downloader' 
              ? 'Integrasi API canggih untuk mengambil konten dari platform sosial media favoritmu secara instan.' 
              : 'Konfigurasikan kunci akses RapidAPI kamu di sini untuk mengaktifkan fitur download.'}
          </p>
        </header>

        {activeTab === 'downloader' ? (
          <div className="space-y-12 relative z-10">
            <div className="relative group">
              <div className="absolute inset-0 bg-indigo-500/5 blur-2xl rounded-full scale-90 group-focus-within:scale-100 transition-transform duration-700"></div>
              <input 
                type="text" 
                value={url} 
                onChange={(e) => setUrl(e.target.value)} 
                placeholder="Tempel link video di sini..." 
                className="relative w-full bg-slate-950 border-2 border-slate-800 p-8 rounded-[2.5rem] text-sm focus:border-indigo-500 outline-none transition-all shadow-inner placeholder:text-slate-700 font-medium" 
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                 {url && (
                    <button 
                      onClick={() => {setUrl(''); setDownloadLink(null); setStatus('');}} 
                      className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 hover:text-red-400 hover:border-red-400/30 transition-all flex items-center justify-center"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                 )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <button onClick={() => handleDownload('yt')} className="p-8 bg-slate-800/20 border border-slate-800/50 rounded-[2.5rem] hover:border-red-500/50 hover:bg-red-500/5 transition-all group flex flex-col items-center shadow-xl">
                <div className="w-16 h-16 bg-red-600/10 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <i className="fab fa-youtube text-3xl text-red-500"></i>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">YouTube</span>
              </button>

              <button onClick={() => handleDownload('tt')} className="p-8 bg-slate-800/20 border border-slate-800/50 rounded-[2.5rem] hover:border-white/30 hover:bg-white/5 transition-all group flex flex-col items-center shadow-xl">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <i className="fab fa-tiktok text-3xl text-white"></i>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">TikTok</span>
              </button>

              <button onClick={() => handleDownload('fbig')} className="p-8 bg-slate-800/20 border border-slate-800/50 rounded-[2.5rem] hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group flex flex-col items-center shadow-xl">
                <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <i className="fab fa-facebook text-3xl text-blue-500"></i>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">Facebook</span>
              </button>

              <button onClick={() => handleDownload('fbig')} className="p-8 bg-slate-800/20 border border-slate-800/50 rounded-[2.5rem] hover:border-pink-500/50 hover:bg-pink-500/5 transition-all group flex flex-col items-center shadow-xl">
                <div className="w-16 h-16 bg-pink-600/10 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <i className="fab fa-instagram text-3xl text-pink-500"></i>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white">Instagram</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8 bg-slate-950/40 p-10 rounded-[3rem] border border-slate-800 relative z-10">
             <div className="grid grid-cols-1 gap-8">
               <div className="space-y-3">
                 <div className="flex items-center space-x-2 ml-2">
                    <i className="fab fa-tiktok text-slate-500"></i>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">TikTok RapidAPI Key</label>
                 </div>
                 <input 
                   type="password" 
                   value={apiConfig.tiktokKey} 
                   onChange={(e) => setApiConfig({...apiConfig, tiktokKey: e.target.value})} 
                   className="w-full bg-slate-900 border border-slate-800 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono tracking-wider transition-all" 
                   placeholder="Mulai dengan: tt-rapid-key-..." 
                 />
               </div>
               
               <div className="space-y-3">
                 <div className="flex items-center space-x-2 ml-2">
                    <i className="fab fa-youtube text-slate-500"></i>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">YouTube RapidAPI Key</label>
                 </div>
                 <input 
                   type="password" 
                   value={apiConfig.youtubeKey} 
                   onChange={(e) => setApiConfig({...apiConfig, youtubeKey: e.target.value})} 
                   className="w-full bg-slate-900 border border-slate-800 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono tracking-wider transition-all" 
                   placeholder="Mulai dengan: yt-rapid-key-..." 
                 />
               </div>

               <div className="space-y-3">
                 <div className="flex items-center space-x-2 ml-2">
                    <i className="fab fa-instagram text-slate-500"></i>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">FB/IG RapidAPI Key</label>
                 </div>
                 <input 
                   type="password" 
                   value={apiConfig.fbIgKey} 
                   onChange={(e) => setApiConfig({...apiConfig, fbIgKey: e.target.value})} 
                   className="w-full bg-slate-900 border border-slate-800 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono tracking-wider transition-all" 
                   placeholder="Mulai dengan: fbig-rapid-key-..." 
                 />
               </div>
             </div>

             <div className="pt-4">
               <button 
                 onClick={saveConfig} 
                 className="w-full py-5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl shadow-orange-600/20 transition-all active:scale-95"
               >
                 Simpan Konfigurasi Key
               </button>
               <p className="text-center text-[10px] text-slate-600 mt-6 font-bold flex items-center justify-center">
                 <i className="fas fa-info-circle mr-2"></i> Kunci disimpan aman secara lokal di browser kamu.
               </p>
             </div>
          </div>
        )}

        {status && (
          <div className="mt-12 p-8 bg-slate-950/80 border border-indigo-500/20 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between animate-in slide-in-from-bottom-4 duration-500 relative z-10 shadow-2xl">
            <div className="flex items-center space-x-6 mb-6 md:mb-0">
              <div className="w-14 h-14 bg-indigo-600/20 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                {loading ? (
                  <i className="fas fa-circle-notch fa-spin text-indigo-500 text-xl"></i>
                ) : (
                  <i className="fas fa-check-circle text-emerald-500 text-xl"></i>
                )}
              </div>
              <div>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Status Engine</span>
                <span className="text-sm font-bold text-slate-300">{status}</span>
              </div>
            </div>
            {downloadLink && (
              <a 
                href={downloadLink} 
                target="_blank"
                rel="noreferrer"
                className="w-full md:w-auto px-12 py-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-emerald-600/30 active:scale-95 flex items-center justify-center"
              >
                <i className="fas fa-download mr-3"></i> Download Video
              </a>
            )}
          </div>
        )}

        <div className="mt-16 pt-8 border-t border-slate-800 flex flex-wrap justify-center gap-12 opacity-20 pointer-events-none">
           <div className="flex items-center space-x-2"><i className="fas fa-shield-virus"></i><span className="text-[9px] font-black uppercase tracking-widest">Rapid Encrypted</span></div>
           <div className="flex items-center space-x-2"><i className="fas fa-bolt-lightning"></i><span className="text-[9px] font-black uppercase tracking-widest">Real-Time Fetching</span></div>
           <div className="flex items-center space-x-2"><i className="fas fa-code"></i><span className="text-[9px] font-black uppercase tracking-widest">Optimized Logic</span></div>
        </div>
      </div>
    </div>
  );
};

export default MediaTools;
