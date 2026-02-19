
import React, { useState, useEffect } from 'react';

const PasswordChecker: React.FC = () => {
  const [password, setPassword] = useState('');
  const [analysis, setAnalysis] = useState({
    score: 0,
    label: 'Kosong',
    color: 'bg-slate-800',
    text: 'text-slate-500',
    checks: {
      length: false,
      upper: false,
      lower: false,
      number: false,
      symbol: false
    }
  });

  useEffect(() => {
    const checks = {
      length: password.length >= 12,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password)
    };

    let score = 0;
    if (password.length > 0) {
      if (password.length >= 8) score += 20;
      if (password.length >= 12) score += 10;
      if (checks.upper) score += 15;
      if (checks.lower) score += 15;
      if (checks.number) score += 20;
      if (checks.symbol) score += 20;
    }

    let label = 'Sangat Lemah';
    let color = 'bg-red-600';
    let text = 'text-red-500';

    if (score === 0) { label = 'Kosong'; color = 'bg-slate-800'; text = 'text-slate-500'; }
    else if (score < 40) { label = 'Lemah'; color = 'bg-orange-500'; text = 'text-orange-500'; }
    else if (score < 70) { label = 'Sedang'; color = 'bg-yellow-500'; text = 'text-yellow-500'; }
    else if (score < 90) { label = 'Kuat'; color = 'bg-emerald-400'; text = 'text-emerald-400'; }
    else { label = 'Sangat Kuat'; color = 'bg-emerald-600'; text = 'text-emerald-600'; }

    setAnalysis({ score, label, color, text, checks });
  }, [password]);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-900/60 p-10 rounded-[2.5rem] border border-slate-800 shadow-2xl">
        <header className="mb-10 text-center">
          <div className="w-16 h-16 bg-emerald-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-user-shield text-3xl text-emerald-500"></i>
          </div>
          <h2 className="text-3xl font-black mb-2">Password Checker</h2>
          <p className="text-slate-400 text-sm">Uji seberapa sulit password kamu untuk didekripsi.</p>
        </header>

        <div className="space-y-8">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Masukkan password untuk dicek..." 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 p-6 rounded-3xl text-xl font-mono focus:ring-2 focus:ring-emerald-500 outline-none text-center"
            />
          </div>

          <div className="bg-slate-950/50 p-6 rounded-3xl border border-slate-800/50">
            <div className="flex justify-between items-end mb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-500 block mb-1">Status Keamanan</span>
                <span className={`text-2xl font-black uppercase italic ${analysis.text}`}>{analysis.label}</span>
              </div>
              <span className="text-xs font-black text-slate-400">{analysis.score}%</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-500 ${analysis.color}`} style={{ width: `${analysis.score}%` }}></div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Minimal 12 Karakter', status: analysis.checks.length },
              { label: 'Huruf Besar (A-Z)', status: analysis.checks.upper },
              { label: 'Huruf Kecil (a-z)', status: analysis.checks.lower },
              { label: 'Angka (0-9)', status: analysis.checks.number },
              { label: 'Simbol (@#$%)', status: analysis.checks.symbol },
            ].map((check, i) => (
              <div key={i} className={`p-4 rounded-2xl border flex items-center justify-between transition-colors ${check.status ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800/30 border-slate-700/50 text-slate-500'}`}>
                <span className="text-xs font-bold uppercase tracking-wide">{check.label}</span>
                <i className={`fas ${check.status ? 'fa-check-circle' : 'fa-circle-xmark'}`}></i>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PasswordChecker;
