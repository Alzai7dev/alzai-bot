
import React from 'react';
import { Link } from 'react-router-dom';
import { getAppLanguage, translations } from '../lib/languages';

const tools = [
  { title: 'AI Chat Pro', desc: 'Powerful assistant with vision and deep reasoning.', path: '/tools/ai-chat', icon: 'fa-robot', color: 'from-indigo-600 to-violet-600', premium: true, size: 'large' },
  { title: 'Password Studio', desc: 'Elite secure keys with military validation.', path: '/tools/password', icon: 'fa-shield-halved', color: 'from-blue-600 to-cyan-500', premium: false, size: 'medium' },
  { title: 'Media Engine', desc: 'No-watermark downloader for social platforms.', path: '/tools/media', icon: 'fa-bolt-lightning', color: 'from-rose-500 to-orange-500', premium: false, size: 'medium' },
  { title: 'AI HD Enhancer', desc: 'Restore pixelated photos into studio quality.', path: '/tools/image-hd', icon: 'fa-wand-magic-sparkles', color: 'from-purple-500 to-pink-500', premium: false, size: 'small' },
  { title: 'QR Studio', desc: 'Create high-quality QR codes for files or URLs.', path: '/tools/qrcode', icon: 'fa-qrcode', color: 'from-emerald-500 to-teal-600', premium: false, size: 'small' },
  { title: 'Python Studio', desc: 'Run complex scripts directly in your browser.', path: '/tools/python', icon: 'fa-terminal', color: 'from-blue-400 to-indigo-500', premium: false, size: 'small' },
  { title: 'Calculator', desc: 'Precision math engine for complex operations.', path: '/tools/calculator', icon: 'fa-calculator', color: 'from-cyan-500 to-blue-500', premium: false, size: 'small' },
  { title: 'AI Translator', desc: 'Instant neural translation for 100+ languages.', path: '/tools/translator', icon: 'fa-language', color: 'from-pink-500 to-rose-600', premium: false, size: 'small' },
  { title: 'Notes AI', desc: 'Smart organization for your digital thoughts.', path: '/tools/notes', icon: 'fa-note-sticky', color: 'from-emerald-500 to-teal-600', premium: false, size: 'small' },
  { title: 'Clicker Game', desc: 'Join the world clicking competition.', path: '/tools/clicker', icon: 'fa-mouse-pointer', color: 'from-orange-400 to-red-500', premium: false, size: 'small' },
  { title: 'Pass Checker', desc: 'Test how long it takes to crack your key.', path: '/tools/pass-check', icon: 'fa-user-shield', color: 'from-amber-500 to-orange-600', premium: false, size: 'small' },
  { title: 'Customer Service', desc: 'Direct access to admin for help and billing.', path: '/support', icon: 'fa-headset', color: 'from-emerald-400 to-green-600', premium: false, size: 'small' },
];

const Dashboard: React.FC = () => {
  const lang = getAppLanguage();
  const t = translations[lang] || translations.en;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <header className="mb-20 text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 blur-[100px] pointer-events-none"></div>
        <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter bg-gradient-to-b from-white to-slate-500 bg-clip-text text-transparent">
          {t.dashboard_title || 'The Next Gen Workstation.'}
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto font-medium">
          {t.dashboard_subtitle || 'Elevate your productivity with our suite of AI-powered tools.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-6 auto-rows-[160px]">
        {tools.map((tool) => (
          <Link 
            key={tool.path} 
            to={tool.path} 
            className={`
              group relative overflow-hidden rounded-[2.5rem] glass-card p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.3)]
              ${tool.size === 'large' ? 'md:col-span-4 md:row-span-2' : tool.size === 'medium' ? 'md:col-span-2 md:row-span-2' : 'md:col-span-2'}
            `}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 bg-gradient-to-br ${tool.color} rounded-bl-full group-hover:scale-125 transition-transform duration-700`}></div>
            
            <div className="flex flex-col h-full justify-between relative z-10">
              <div>
                <div className={`w-12 h-12 mb-6 rounded-2xl flex items-center justify-center bg-gradient-to-br ${tool.color} shadow-lg shadow-indigo-500/20`}>
                  <i className={`fas ${tool.icon} text-white text-xl`}></i>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-black group-hover:text-indigo-400 transition-colors tracking-tight">{tool.title}</h3>
                  {tool.premium && (
                    <span className="text-[9px] bg-indigo-500 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">PRO</span>
                  )}
                </div>
                <p className="text-slate-400 text-sm leading-snug max-w-[200px]">{tool.desc}</p>
              </div>
              
              <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-indigo-400 transition-colors">
                Launch Tool < i className="fas fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
