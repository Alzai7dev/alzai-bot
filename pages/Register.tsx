
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'signup' | 'otp'>('signup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data: authData, error: authError } = await (supabase.auth as any).signUp({
        email: formData.email,
        password: formData.password,
        options: { data: { username: formData.username } }
      });

      if (authError) throw authError;

      if (authData.user) {
        setStep('otp');
      }
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat mendaftar.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: otpError } = await (supabase.auth as any).verifyOtp({
        email: formData.email,
        token: otp,
        type: 'signup'
      });

      if (otpError) throw otpError;

      if (data.user) {
        await supabase.from('profiles').insert([
          { id: data.user.id, username: formData.username, email: formData.email, tier: 'FREE' }
        ]);

        localStorage.setItem('app_user', JSON.stringify({
          id: data.user.id,
          email: formData.email,
          username: formData.username
        }));
        
        alert("Email Berhasil Diverifikasi!");
        navigate('/');
      }
    } catch (err: any) {
      setError("Kode OTP salah atau sudah kadaluwarsa.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12">
      <div className="bg-slate-900/60 p-10 rounded-[2.5rem] border border-slate-800 shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center font-black text-3xl mx-auto mb-6 italic">Az7</div>
          <h2 className="text-3xl font-bold mb-2">{step === 'signup' ? 'Create Account' : 'Verifikasi Email'}</h2>
          <p className="text-slate-400 text-sm">
            {step === 'signup' ? 'Bergabung dengan Az7 AI Suite' : `Masukkan kode OTP yang dikirim ke ${formData.email}`}
          </p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center animate-pulse">
            <i className="fas fa-triangle-exclamation mr-3"></i> {error}
          </div>
        )}
        
        {step === 'signup' ? (
          <form onSubmit={handleSignUp} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Username</label>
              <input type="text" required className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Username kamu" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
              <input type="email" required className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="email@contoh.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Password</label>
              <input type="password" required className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Min 6 karakter" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-600/20">
              {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : "Daftar Sekarang"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Kode OTP</label>
              <input type="text" required maxLength={6} className="w-full bg-slate-950 border border-slate-800 p-6 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-center text-3xl font-black tracking-[0.5em] text-indigo-400" placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold">
              {loading ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : "Verifikasi & Masuk"}
            </button>
            <button type="button" onClick={() => setStep('signup')} className="w-full text-slate-500 text-xs font-bold uppercase tracking-widest hover:text-white">Kembali</button>
          </form>
        )}
        
        {step === 'signup' && (
          <p className="mt-8 text-center text-sm text-slate-500">
            Sudah punya akun? <Link to="/login" className="text-indigo-400 font-bold hover:text-indigo-300">Login di sini</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Register;
