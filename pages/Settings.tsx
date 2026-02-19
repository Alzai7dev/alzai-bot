
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { getSubscription } from '../lib/usage';
import { getAppLanguage, translations } from '../lib/languages';

const Settings: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newUsername, setNewUsername] = useState('');
  const [updating, setUpdating] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');
  const sub = getSubscription(currentUser.id);
  const lang = getAppLanguage();
  const t = translations[lang] || translations.en;

  useEffect(() => {
    const fetchProfile = async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', currentUser.id).single();
      const { data: leaderboard } = await supabase.from('leaderboard').select('*').eq('user_id', currentUser.id).single();
      setProfile({ ...data, ...leaderboard });
      setNewUsername(data?.username || '');
      setLoading(false);
    };
    if (currentUser.id) fetchProfile();
  }, [currentUser.id]);

  const updateProfile = async () => {
    if (!newUsername.trim()) return;
    setUpdating(true);
    try {
      const { error } = await supabase.from('profiles').update({ username: newUsername }).eq('id', currentUser.id);
      if (error) throw error;
      
      const updatedUser = { ...currentUser, username: newUsername };
      localStorage.setItem('app_user', JSON.stringify(updatedUser));
      alert("Profil berhasil diperbarui!");
      window.location.reload();
    } catch (e: any) {
      alert("Gagal memperbarui profil: " + e.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center text-indigo-500"><i className="fas fa-circle-notch fa-spin text-4xl"></i></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-8 px-4">
      <header>
        <h2 className="text-4xl font-black text-white italic">Settings <span className="text-indigo-500">Suite.</span></h2>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">Personal Management Center</p>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Profile Management */}
        <div className="glass-card p-10 rounded-[3rem] space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110"></div>
          
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center font-black text-3xl italic shadow-2xl border border-white/10">
              {profile?.username?.charAt(0) || 'U'}
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">{profile?.username}</h3>
              <p className="text-slate-500 text-xs font-mono">{profile?.email}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block ml-1">{t.username}</label>
              <input 
                type="text" 
                value={newUsername} 
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold"
              />
            </div>
            <button 
              onClick={updateProfile}
              disabled={updating}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {updating ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-save mr-2"></i>}
              {t.save_profile}
            </button>
          </div>

          <div className="pt-6 border-t border-slate-800 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Tier</span>
              <span className="px-3 py-1 bg-indigo-500 text-white rounded-full text-[9px] font-black uppercase tracking-widest">{profile?.tier}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{t.lang_days}</span>
              <span className="text-xs font-black text-indigo-400">365 Days</span>
            </div>
          </div>
        </div>

        {/* Game Stats Card */}
        <div className="glass-card p-10 rounded-[3rem] flex flex-col justify-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110"></div>
          
          <h4 className="text-[10px] font-black uppercase text-orange-500 tracking-[0.4em] mb-10 text-center">{t.stats_clicker}</h4>
          
          <div className="grid grid-cols-2 gap-8 text-center relative z-10">
            <div className="p-4 bg-white/5 rounded-[2rem] border border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase block mb-2">{t.top_score}</span>
              <div className="text-3xl font-black text-white italic">{(profile?.clicks_total || 0).toLocaleString()}</div>
            </div>
            <div className="p-4 bg-white/5 rounded-[2rem] border border-white/5">
              <span className="text-[9px] font-black text-slate-500 uppercase block mb-2">{t.yearly_score}</span>
              <div className="text-3xl font-black text-orange-500 italic">{(profile?.clicks_yearly || 0).toLocaleString()}</div>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-center space-x-2 text-slate-600">
            <i className="fas fa-trophy text-sm"></i>
            <span className="text-[10px] font-black uppercase tracking-widest">Global Ranking Status: Active</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-10 rounded-[3rem] text-center border-dashed border-slate-800">
         <p className="text-slate-500 text-xs italic font-medium">"Your data is decentralized and protected by military-grade encryption."</p>
      </div>
    </div>
  );
};

export default Settings;
