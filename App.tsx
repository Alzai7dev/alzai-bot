
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import History from './pages/History';
import Settings from './pages/Settings';
import PasswordGenerator from './pages/tools/PasswordGenerator';
import QRCodeGenerator from './pages/tools/QRCodeGenerator';
import Summarizer from './pages/tools/Summarizer';
import ImageEnhancer from './pages/tools/ImageEnhancer';
import AIChat from './pages/tools/AIChat';
import Notes from './pages/tools/Notes';
import PythonIDE from './pages/tools/PythonIDE';
import PasswordChecker from './pages/tools/PasswordChecker';
import Translator from './pages/tools/Translator';
import Calculator from './pages/tools/Calculator';
import CustomerSupport from './pages/tools/CustomerSupport';
import ClickerGame from './pages/tools/ClickerGame';
import MediaTools from './pages/tools/MediaTools';
import AdminDashboard from './pages/AdminDashboard';
import { supabase } from './lib/supabase';
import { setSubscriptionLocally } from './lib/usage';

const OfflineGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const location = useLocation();
  const isPythonPage = location.pathname === '/tools/python';

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOnline && !isPythonPage) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-6 text-center">
        <div className="max-w-md">
          <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse"><i className="fas fa-wifi-slash text-4xl text-red-500"></i></div>
          <h2 className="text-3xl font-black mb-4">Sinyal Terputus</h2>
          <button onClick={() => window.location.reload()} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black">Coba Lagi</button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  const [user, setUser] = useState<{ id: string; email: string; username: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to auth changes to handle login/logout without manual refresh
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase.from('profiles').select('username, tier').eq('id', session.user.id).single();
        if (profile?.tier) setSubscriptionLocally(session.user.id, profile.tier);
        const userData = { id: session.user.id, email: session.user.email!, username: profile?.username || 'User' };
        setUser(userData);
        localStorage.setItem('app_user', JSON.stringify(userData));
      } else {
        setUser(null);
        localStorage.removeItem('app_user');
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="h-screen flex items-center justify-center text-indigo-500"><i className="fas fa-circle-notch fa-spin text-4xl"></i></div>;

  return (
    <HashRouter>
      <OfflineGuard>
        <div className="min-h-screen flex flex-col">
          {user && <Navbar user={user} onLogout={async () => { await supabase.auth.signOut(); setUser(null); }} />}
          <main className="flex-grow container mx-auto px-4 py-8">
            <Routes>
              <Route path="/login" element={!user ? <Login onLogin={() => {}} /> : <Navigate to="/" />} />
              <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
              <Route path="/history" element={user ? <History /> : <Navigate to="/login" />} />
              <Route path="/settings" element={user ? <Settings /> : <Navigate to="/login" />} />
              <Route path="/tools/ai-chat" element={user ? <AIChat /> : <Navigate to="/login" />} />
              <Route path="/tools/notes" element={user ? <Notes /> : <Navigate to="/login" />} />
              <Route path="/tools/python" element={user ? <PythonIDE /> : <Navigate to="/login" />} />
              <Route path="/tools/password" element={user ? <PasswordGenerator /> : <Navigate to="/login" />} />
              <Route path="/tools/pass-check" element={user ? <PasswordChecker /> : <Navigate to="/login" />} />
              <Route path="/tools/translator" element={user ? <Translator /> : <Navigate to="/login" />} />
              <Route path="/tools/qrcode" element={user ? <QRCodeGenerator /> : <Navigate to="/login" />} />
              <Route path="/tools/summarizer" element={user ? <Summarizer /> : <Navigate to="/login" />} />
              <Route path="/tools/image-hd" element={user ? <ImageEnhancer /> : <Navigate to="/login" />} />
              <Route path="/tools/calculator" element={user ? <Calculator /> : <Navigate to="/login" />} />
              <Route path="/tools/clicker" element={user ? <ClickerGame /> : <Navigate to="/login" />} />
              <Route path="/tools/media" element={user ? <MediaTools /> : <Navigate to="/login" />} />
              <Route path="/admin-7even" element={user ? <AdminDashboard /> : <Navigate to="/login" />} />
              <Route path="/support" element={user ? <CustomerSupport /> : <Navigate to="/login" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </OfflineGuard>
    </HashRouter>
  );
};

export default App;
