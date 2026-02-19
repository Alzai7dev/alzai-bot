
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface PaymentRecord {
  id: string;
  amount: number;
  tier: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  proof_url: string;
  created_at: string;
}

const History: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = JSON.parse(localStorage.getItem('app_user') || '{}');

  useEffect(() => {
    const fetchHistory = async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });

      if (data) setPayments(data);
      setLoading(false);
    };

    if (currentUser.id) fetchHistory();
  }, [currentUser.id]);

  return (
    <div className="max-w-5xl mx-auto py-8">
      <header className="mb-10">
        <h2 className="text-4xl font-black text-white flex items-center">
          <i className="fas fa-receipt mr-4 text-indigo-500"></i>
          Riwayat Transaksi
        </h2>
        <p className="text-slate-500 text-sm mt-2 font-bold uppercase tracking-widest">Pantau status upgrade paket kamu di sini.</p>
      </header>

      <div className="bg-slate-900/60 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/40 border-b border-slate-800">
              <tr>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Paket</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Nominal</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Status</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Bukti TF</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-slate-600 italic">Memuat riwayat...</td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-slate-600 italic">Belum ada transaksi.</td></tr>
              ) : payments.map((p) => (
                <tr key={p.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-6">
                    <span className="font-black text-white">{p.tier}</span>
                  </td>
                  <td className="p-6 font-mono text-xs text-slate-300">
                    Rp {p.amount.toLocaleString()}
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                      p.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500' : 
                      p.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-6">
                    {p.proof_url ? (
                      <a href={p.proof_url} target="_blank" rel="noreferrer" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-indigo-600 transition-colors group">
                        <i className="fas fa-image text-slate-500 group-hover:text-white"></i>
                      </a>
                    ) : (
                      <span className="text-[9px] text-slate-600 font-bold italic">No Proof</span>
                    )}
                  </td>
                  <td className="p-6 text-[10px] text-slate-500">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 p-8 bg-indigo-600/5 border border-indigo-500/10 rounded-[2.5rem] flex items-center space-x-6">
        <div className="w-12 h-12 bg-indigo-600/10 rounded-2xl flex items-center justify-center shrink-0">
          <i className="fas fa-info-circle text-indigo-500"></i>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed font-medium">
          Jika status transaksi kamu <span className="text-amber-500 font-bold">PENDING</span> lebih dari 15 menit, harap hubungi admin via WhatsApp untuk mempercepat proses aktivasi secara manual. Pastikan bukti transfer yang kamu upload terlihat jelas.
        </p>
      </div>
    </div>
  );
};

export default History;
