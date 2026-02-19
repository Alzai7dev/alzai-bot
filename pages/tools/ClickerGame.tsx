
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';

interface LeaderboardEntry {
  username: string;
  country_code: string;
  clicks_daily: number;
  clicks_weekly: number;
  clicks_yearly: number;
  clicks_total: number;
}

const ClickerGame: React.FC = () => {
  const [clicks, setClicks] = useState(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [view, setView] = useState<'daily' | 'weekly' | 'yearly'>('weekly');
  const [isSyncing, setIsSyncing] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Inisialisasi Suara
  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'); // Suara klik "pop"
    audioRef.current.volume = 0.2;
    loadLocalClicks();
    fetchLeaderboard();
  }, []);

  const loadLocalClicks = () => {
    const saved = localStorage.getItem(`clicker_${currentUser.id}`);
    if (saved) setClicks(parseInt(saved));
  };

  const fetchLeaderboard = async () => {
    const { data, error } = await supabase
      .from('leaderboard')
      .select(`
        clicks_daily, 
        clicks_weekly, 
        clicks_yearly, 
        clicks_total,
        profiles!inner(username, country_code)
      `)
      .order(`clicks_${view}`, { ascending: false })
      .limit(10);

    if (data) {
      const formatted = data.map((d: any) => ({
        username: d.profiles.username,
        country_code: d.profiles.country_code,
        clicks_daily: d.clicks_daily,
        clicks_weekly: d.clicks_weekly,
        clicks_yearly: d.clicks_yearly,
        clicks_total: d.clicks_total
      }));
      setLeaderboard(formatted);
    }
  };

  const syncToDB = async (newVal: number) => {
    setIsSyncing(true);
    const { error } = await supabase
      .from('leaderboard')
      .upsert({
        user_id: currentUser.id,
        clicks_daily: newVal, // Dalam sistem asli ini harusnya increment logic
        clicks_weekly: newVal,
        clicks_yearly: newVal,
        clicks_total: newVal,
        last_click_at: new Date().toISOString()
      });
    setIsSyncing(false);
    fetchLeaderboard();
  };

  const handleClick = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
    const newVal = clicks + 1;
    setClicks(newVal);
    localStorage.setItem(`clicker_${currentUser.id}`, newVal.toString());
    
    // Debounce sinkronisasi agar tidak spam database
    if (newVal % 10 === 0) {
      syncToDB(newVal);
    }
  };

  const getFlag = (code: string) => {
    const codePoints = code
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10">
      {/* Game Area */}
      <div className="bg-slate-900/60 p-12 rounded-[3rem] border border-slate-800 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
           <div className={`h-full bg-orange-500 transition-all duration-300 ${isSyncing ? 'w-full opacity-100' : 'w-0 opacity-0'}`}></div>
        </div>
        
        <header className="text-center mb-12">
          <h2 className="text-5xl font-black text-orange-500 mb-2">Az7 Clicker</h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">War of the Fingers</p>
        </header>

        <div className="relative group">
           <div className="absolute inset-0 bg-orange-500/20 blur-3xl rounded-full group-hover:scale-150 transition-transform duration-500"></div>
           <button 
             onClick={handleClick}
             className="relative w-64 h-64 bg-gradient-to-br from-orange-500 to-red-600 rounded-full shadow-2xl shadow-orange-600/40 flex flex-col items-center justify-center transform active:scale-90 transition-all border-[12px] border-white/10"
           >
              <i className="fas fa-hand-pointer text-6xl text-white mb-2"></i>
              <span className="text-4xl font-black text-white">{clicks.toLocaleString()}</span>
           </button>
        </div>

        <div className="mt-12 p-6 bg-slate-950/50 rounded-3xl border border-slate-800 w-full text-center">
          <p className="text-slate-400 text-sm italic mb-1">Setiap 10 klik tersinkronisasi ke Global Leaderboard.</p>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-black text-slate-500 uppercase">Live World Sync Active</span>
          </div>
        </div>
      </div>

      {/* Leaderboard Area */}
      <div className="bg-slate-900/60 rounded-[3rem] border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <header className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
           <div>
             <h3 className="text-2xl font-black text-white">Leaderboard</h3>
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Reset Day 7 @ 08:00 AM</p>
           </div>
           <div className="flex p-1 bg-slate-800 rounded-xl">
             {(['daily', 'weekly', 'yearly'] as const).map(v => (
               <button 
                 key={v}
                 onClick={() => { setView(v); fetchLeaderboard(); }}
                 className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${view === v ? 'bg-orange-500 text-white' : 'text-slate-500 hover:text-white'}`}
               >
                 {v}
               </button>
             ))}
           </div>
        </header>

        <div className="flex-grow p-4 space-y-2 overflow-y-auto max-h-[500px]">
          {leaderboard.length === 0 && <div className="text-center py-20 text-slate-700 italic">Memuat ranking dunia...</div>}
          {leaderboard.map((entry, idx) => (
            <div 
              key={idx}
              className={`flex items-center p-4 rounded-2xl border transition-all ${idx === 0 ? 'bg-orange-500/10 border-orange-500/50' : 'bg-slate-800/30 border-slate-800'}`}
            >
              <div className="w-8 font-black text-slate-600">{idx + 1}.</div>
              <div className="text-2xl mr-4">{getFlag(entry.country_code || 'ID')}</div>
              <div className="flex-grow">
                <div className="font-bold text-white text-sm">{entry.username}</div>
                <div className="text-[10px] text-slate-500 uppercase font-black">{entry.country_code} &bull; {entry.clicks_total.toLocaleString()} Total</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-black text-orange-400">
                  {view === 'daily' ? entry.clicks_daily : view === 'weekly' ? entry.clicks_weekly : entry.clicks_yearly}
                </div>
                <div className="text-[8px] font-black text-slate-600 uppercase">Clicks</div>
              </div>
              {idx === 0 && <div className="ml-4 text-orange-500"><i className="fas fa-crown"></i></div>}
            </div>
          ))}
        </div>

        <div className="p-6 bg-slate-950/40 text-center border-t border-slate-800">
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em]">
            Kompetisi sehat &bull; No Macros allowed
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClickerGame;
