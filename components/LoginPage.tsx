import React, { useState } from 'react';
import { Mail, Lock, AlertTriangle, Loader2 } from 'lucide-react';
import Logo from './Logo';
import { authApi, authStorage } from '../services/aiService';

interface LoginPageProps {
  onLogin: () => void;
  onSwitchToSignUp: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onSwitchToSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const data = await authApi.login(email, password);
      if (data.success) {
        authStorage.setTokens(data.accessToken, data.refreshToken);
        authStorage.setUser(data.user);
        onLogin();
      } else {
        setError(data.message || 'Login failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Make sure the backend is running (npm run dev in /backend).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left: Login Form */}
        <div className="glass-card rounded-2xl p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            <Logo className="w-40 h-auto" />
          </div>
          <h2 className="text-2xl font-bold text-center mb-1">Welcome Back!</h2>
          <p className="text-center text-muted-text dark:text-dark-muted-text mb-8">Log in to continue to DocMind.</p>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 text-red-500 rounded-lg text-sm mb-4">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-muted-text dark:text-dark-muted-text mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-text dark:text-dark-muted-text" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-white/20 dark:bg-black/20 border border-white/20 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-text dark:placeholder:text-dark-muted-text"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-muted-text dark:text-dark-muted-text mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-text dark:text-dark-muted-text" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-white/20 dark:bg-black/20 border border-white/20 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-text dark:placeholder:text-dark-muted-text"
                />
              </div>
              <a href="#" onClick={(e) => e.preventDefault()} className="text-xs text-primary hover:underline mt-2 block text-right">
                Forgot password?
              </a>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-primary text-dark-text text-lg font-bold rounded-xl hover:bg-opacity-80 disabled:bg-opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-primary/30 transform hover:scale-105 active:scale-95"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /><span>Signing in...</span></> : 'Log In'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-text dark:text-dark-muted-text mt-6">
            Don't have an account?{' '}
            <button onClick={onSwitchToSignUp} className="font-semibold text-primary hover:underline">
              Sign up
            </button>
          </p>
        </div>

        {/* Right: Demo Credentials Panel */}
        <div className="glass-card rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/20 dark:bg-primary/30 rounded-2xl mb-4">
              <span className="text-2xl">⚡</span>
            </div>
            <h3 className="text-xl font-bold">Demo Accounts</h3>
            <p className="text-sm text-muted-text dark:text-dark-muted-text mt-1">
              Click a card to auto-fill the login form
            </p>
          </div>

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => { setEmail('demo@docmind.app'); setPassword('demo1234'); setError(''); }}
              className="w-full text-left p-4 bg-white/20 dark:bg-white/5 hover:bg-primary/20 dark:hover:bg-primary/30 border border-white/20 dark:border-white/10 rounded-xl transition-all group"
            >
              <p className="font-semibold group-hover:text-primary transition-colors flex items-center gap-2">
                Demo (Gemini)
                <span className="ml-auto text-xs px-2 py-0.5 bg-green-500/20 text-green-600 dark:text-green-400 rounded-full">Cloud AI</span>
              </p>
              <p className="text-xs text-muted-text dark:text-dark-muted-text mt-1.5 font-mono">demo@docmind.app</p>
              <p className="text-xs text-muted-text dark:text-dark-muted-text mt-0.5 font-mono">demo1234</p>
            </button>

            <button
              type="button"
              onClick={() => { setEmail('ollama@docmind.app'); setPassword('ollama1234'); setError(''); }}
              className="w-full text-left p-4 bg-white/20 dark:bg-white/5 hover:bg-primary/20 dark:hover:bg-primary/30 border border-white/20 dark:border-white/10 rounded-xl transition-all group"
            >
              <p className="font-semibold group-hover:text-primary transition-colors flex items-center gap-2">
                Demo (Ollama)
                <span className="ml-auto text-xs px-2 py-0.5 bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-full">Local AI</span>
              </p>
              <p className="text-xs text-muted-text dark:text-dark-muted-text mt-1.5 font-mono">ollama@docmind.app</p>
              <p className="text-xs text-muted-text dark:text-dark-muted-text mt-0.5 font-mono">ollama1234</p>
            </button>
          </div>

          <div className="mt-6 p-4 bg-primary/10 dark:bg-primary/20 rounded-xl">
            <p className="text-xs text-muted-text dark:text-dark-muted-text leading-relaxed">
              <span className="font-semibold text-primary">💡 Tip:</span> Click a demo card above to instantly fill the login form, then press <span className="font-semibold">Log In</span>. No registration needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
