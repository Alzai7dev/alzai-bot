
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSubscription, UserTier, setSubscription } from '../lib/usage';
import { LANGUAGES, getAppLanguage, setAppLanguage, LanguageCode } from '../lib/languages';
import PaymentModal from './PaymentModal';

interface NavbarProps {
  user: { id: string, username: string };
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const sub = getSubscription(user.id);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [currentLang, setCurrentLang] = useState<LanguageCode>(getAppLanguage());
  const [showLangDropdown, setShowLangDropdown] = useState(false);

  const handleLangChange = (code: LanguageCode) => {
    setAppLanguage(code);
    setCurrentLang(code);
    setShowLangDropdown(false);
    window.location.reload();
  };

  return (
    <>
      <PaymentModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} onSuccess={(tier) => { setSubscription(user.id, tier); window.location.reload(); }} />
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-[60]">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-white italic shadow-lg">Az7</div>
            <span className="text-xl font-black bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Az7 AI</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex items-center space-x-6 text-[10px] font-black uppercase tracking-widest mr-4">
              <Link to="/" className="text-slate-400 hover:text-white transition-colors">Home</Link>
              <Link to="/history" className="text-slate-400 hover:text-white transition-colors">History</Link>
              <Link to="/settings" className="text-slate-400 hover:text-white transition-colors">Settings</Link>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center hover:border-indigo-500 transition-colors"
              >
                {LANGUAGES.find(l => l.code === currentLang)?.flag}
              </button>
              {showLangDropdown && (
                <div className="absolute right-40 top-16 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                  {LANGUAGES.map(lang => (
                    <button key={lang.code} onClick={() => handleLangChange(lang.code)} className={`w-full text-left px-4 py-3 text-[10px] font-black flex items-center space-x-3 hover:bg-indigo-600/20 ${currentLang === lang.code ? 'text-indigo-400 bg-indigo-600/10' : 'text-slate-400'}`}>
                      <span>{lang.flag} {lang.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {sub.tier === 'FREE' && (
                <button onClick={() => setShowUpgradeModal(true)} className="bg-indigo-600 text-white text-[9px] font-black px-4 py-2 rounded-xl uppercase tracking-widest hover:bg-indigo-500 transition-all">Upgrade</button>
              )}

              <Link to="/settings" className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 space-x-3 hover:border-indigo-500 transition-colors">
                <span className="text-[10px] font-black text-slate-300">{user.username}</span>
                <span className="text-[8px] bg-indigo-500 text-white font-black px-1.5 py-0.5 rounded uppercase">{sub.tier}</span>
              </Link>
              
              <button onClick={onLogout} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-red-400 transition-colors">
                <i className="fas fa-power-off"></i>
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
