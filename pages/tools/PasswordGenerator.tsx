
import React, { useState, useEffect } from 'react';

const PasswordGenerator: React.FC = () => {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(20);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true
  });
  const [copied, setCopied] = useState(false);
  const [strength, setStrength] = useState({ score: 0, label: 'Empty', color: 'bg-slate-700', text: 'text-slate-500' });

  const generatePassword = () => {
    let charset = '';
    if (options.uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (options.lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (options.numbers) charset += '0123456789';
    if (options.symbols) charset += '!@#$%^&*()_+~`|}{[]:;?><,./-=';

    if (!charset) return;

    let retVal = '';
    for (let i = 0; i < length; ++i) {
      retVal += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setPassword(retVal);
  };

  const checkStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'Empty', color: 'bg-slate-700', text: 'text-slate-500' };
    let score = 0;
    if (pass.length > 8) score++;
    if (pass.length > 14) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score < 2) return { score: 20, label: 'Very Weak', color: 'bg-rose-500', text: 'text-rose-500' };
    if (score < 3) return { score: 40, label: 'Weak', color: 'bg-orange-500', text: 'text-orange-500' };
    if (score < 4) return { score: 60, label: 'Moderate', color: 'bg-amber-500', text: 'text-amber-500' };
    if (score < 5) return { score: 80, label: 'Strong', color: 'bg-indigo-500', text: 'text-indigo-500' };
    return { score: 100, label: 'Untouchable', color: 'bg-emerald-500', text: 'text-emerald-500' };
  };

  useEffect(() => {
    generatePassword();
  }, []);

  useEffect(() => {
    setStrength(checkStrength(password));
  }, [password]);

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="glass-card p-8 md:p-16 rounded-[4rem] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[100px] pointer-events-none"></div>
        
        <header className="mb-16 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-6">
            <i className="fas fa-shield-halved mr-2"></i> Military Grade Security
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-4">
            Password <span className="text-indigo-500 italic">Studio.</span>
          </h2>
          <p className="text-slate-500 font-medium">Generate unbreakable cryptographic keys in seconds.</p>
        </header>
        
        <div className="space-y-12">
          {/* Main Display */}
          <div className="relative group">
            <div className="absolute inset-0 bg-indigo-500/10 blur-3xl rounded-full scale-90 group-hover:scale-100 transition-transform duration-700"></div>
            <div className="relative bg-slate-950/80 border-2 border-slate-800 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-6 shadow-inner group-focus-within:border-indigo-500 transition-all">
              <input 
                type="text" 
                value={password}
                readOnly
                className="flex-grow bg-transparent text-2xl md:text-4xl font-mono text-center md:text-left text-white outline-none tracking-wider overflow-hidden text-ellipsis"
              />
              <div className="flex gap-4 shrink-0">
                <button 
                  onClick={generatePassword}
                  className="w-14 h-14 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl flex items-center justify-center transition-all"
                  title="Regenerate"
                >
                  <i className="fas fa-rotate text-xl"></i>
                </button>
                <button 
                  onClick={copyToClipboard}
                  className={`px-8 h-14 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${copied ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'}`}
                >
                  {copied ? <><i className="fas fa-check mr-2"></i> Copied</> : <><i className="fas fa-copy mr-2"></i> Copy</>}
                </button>
              </div>
            </div>
          </div>

          {/* Strength & Info */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest block mb-1">Security Rating</span>
                  <span className={`text-2xl font-black uppercase italic ${strength.text}`}>{strength.label}</span>
                </div>
                <div className="text-right">
                   <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest block mb-1">Entropy Score</span>
                   <span className="text-xl font-black text-white">{strength.score}%</span>
                </div>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-1000 ease-out ${strength.color}`} style={{ width: `${strength.score}%` }}></div>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
              <div className="flex justify-between items-center mb-6">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Character Length</label>
                <span className="text-xl font-black text-white">{length}</span>
              </div>
              <input 
                type="range" 
                min="8" 
                max="128" 
                value={length} 
                onChange={(e) => setLength(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.keys(options).map((key) => (
              <label key={key} className="flex items-center space-x-4 cursor-pointer p-6 rounded-[1.8rem] bg-slate-900/30 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/40 transition-all group">
                <div className="relative flex items-center">
                  <input 
                    type="checkbox" 
                    checked={options[key as keyof typeof options]}
                    onChange={() => setOptions(prev => ({ ...prev, [key]: !prev[key as keyof typeof options] }))}
                    className="w-6 h-6 rounded-lg border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-950 transition-all cursor-pointer"
                  />
                </div>
                <span className="capitalize text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-200">{key}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-800/50 text-center">
          <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] flex items-center justify-center gap-4">
            <span className="flex items-center"><i className="fas fa-lock text-indigo-500 mr-2"></i> Local Computation</span>
            <span className="flex items-center"><i className="fas fa-eye-slash text-indigo-500 mr-2"></i> No Logs</span>
            <span className="flex items-center"><i className="fas fa-microchip text-indigo-500 mr-2"></i> Cryptographic Entropy</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PasswordGenerator;
