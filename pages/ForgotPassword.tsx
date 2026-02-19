
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <div className="bg-slate-900/60 p-10 rounded-[2.5rem] border border-slate-800">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-key text-2xl text-indigo-400"></i>
          </div>
          <h2 className="text-3xl font-bold mb-2">Forgot Password?</h2>
          <p className="text-slate-400">No worries, we'll send you reset instructions.</p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold">
              Send Reset Link
            </button>
          </form>
        ) : (
          <div className="text-center py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl mb-6">
            <i className="fas fa-check-circle text-emerald-500 text-4xl mb-4"></i>
            <h3 className="font-bold text-lg mb-1">Check your email</h3>
            <p className="text-sm text-slate-400">We've sent a recovery link to <b>{email}</b></p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/login" className="text-sm text-slate-400 hover:text-indigo-400">
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Login
          </Link>
        </div>
      </div>
      
      <div className="mt-12 p-6 bg-indigo-500/5 rounded-3xl border border-indigo-500/10 text-center">
        <p className="text-sm font-bold text-indigo-300 italic tracking-wide">
          pastikan koneksi kamu tetap terjaga yah ^_^
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
