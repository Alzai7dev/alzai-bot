
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface LoginProps {
  onLogin: (user: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });
      if (authError) throw authError;
      // Session handling is now in App.tsx
    } catch (err: any) {
      setError(err.message === 'Invalid login credentials' ? "Email atau password salah." : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12">
      <div className="glass-card p-10 rounded-[3rem] shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center font-black text-3xl mx-auto mb-6 shadow-xl italic">Az7</div>
          <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
          <p className="text-slate-400 text-sm">Masuk ke Az7 AI Future Suite</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center">
            <i className="fas fa-circle-exclamation mr-3"></i>
            {error}
          </div>
        )}

        <button 
          onClick={handleGoogleLogin}
          className="w-full py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center mb-6 hover:bg-slate-200 transition-all shadow-xl"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 mr-3" />
          Continue with Google
        </button>

        <div className="flex items-center mb-6">
          <div className="flex-grow h-px bg-slate-800"></div>
          <span className="px-4 text-[10px] font-black uppercase text-slate-600">Atau Email</span>
          <div className="flex-grow h-px bg-slate-800"></div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <input type="email" required className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl outline-none" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <input type="password" required className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl outline-none" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
          <button type="submit" disabled={loading} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-lg">
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : "Sign In"}
          </button>
        </form>
        
        <p className="mt-8 text-center text-sm text-slate-500">
          Belum punya akun? <Link to="/register" className="text-indigo-400 font-bold">Daftar</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
