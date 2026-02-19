
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');

  const ADMIN_USERNAME = 'alzaialfath'; 

  useEffect(() => {
    if (currentUser.username !== ADMIN_USERNAME) {
      alert("Akses Ditolak! Ini adalah halaman rahasia.");
      navigate('/');
      return;
    }

    const fetchData = async () => {
      const { data: userData } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      const { data: payData } = await supabase.from('payments').select('*, profiles(username)').order('created_at', { ascending: false });
      
      if (userData) setUsers(userData);
      if (payData) setPayments(payData);
      setLoading(false);
    };

    fetchData();
  }, [currentUser.username, navigate]);

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <header className="mb-10 flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black text-indigo-400">Admin Panel</h2>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Az7 AI Global Management</p>
        </div>
        <div className="flex space-x-4">
           <div className="px-6 py-2 bg-indigo-600/10 border border-indigo-500/20 rounded-full text-indigo-400 font-black text-xs">Users: {users.length}</div>
           <div className="px-6 py-2 bg-emerald-600/10 border border-emerald-500/20 rounded-full text-emerald-400 font-black text-xs">Payments: {payments.length}</div>
        </div>
      </header>

      {/* Section Pembayaran */}
      <section>
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center">
          <i className="fas fa-money-bill-wave mr-2 text-emerald-500"></i>
          Verifikasi Pembayaran Masuk
        </h3>
        <div className="bg-slate-900/60 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl">
          <table className="w-full text-left">
            <thead className="bg-slate-950/40 border-b border-slate-800">
              <tr>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500">Username</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500">Tier</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500">Amount</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500">Bukti</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-6 text-sm font-bold text-white">{p.profiles?.username || 'Unknown'}</td>
                  <td className="p-6 text-xs text-indigo-400 font-black">{p.tier}</td>
                  <td className="p-6 text-xs font-mono">Rp {p.amount.toLocaleString()}</td>
                  <td className="p-6">
                    {p.proof_url ? (
                      <a href={p.proof_url} target="_blank" className="text-emerald-500 hover:underline font-bold text-[10px] uppercase">Lihat Foto</a>
                    ) : (
                      <span className="text-red-500 font-bold text-[10px] uppercase">No Proof!</span>
                    )}
                  </td>
                  <td className="p-6">
                     <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${p.status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section Users */}
      <section>
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center">
          <i className="fas fa-users mr-2 text-indigo-500"></i>
          Daftar Pengguna Global
        </h3>
        <div className="bg-slate-900/60 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-950/40 border-b border-slate-800 text-[10px] font-black uppercase text-slate-500 tracking-widest">
              <tr>
                <th className="p-6">User</th>
                <th className="p-6">Tier</th>
                <th className="p-6">Email</th>
                <th className="p-6">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr><td colSpan={4} className="p-12 text-center text-slate-600 italic">Memuat data...</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="hover:bg-indigo-600/5 transition-colors">
                  <td className="p-6 font-bold text-white">{u.username}</td>
                  <td className="p-6"><span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${u.tier === 'FREE' ? 'bg-slate-800 text-slate-400' : u.tier === 'PRO' ? 'bg-indigo-600' : u.tier === 'STAR' ? 'bg-indigo-400' : 'bg-amber-600'}`}>{u.tier}</span></td>
                  <td className="p-6 text-sm text-slate-400">{u.email}</td>
                  <td className="p-6 text-[10px] text-slate-600">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
