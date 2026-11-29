import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  Database,
  Shield,
  Eye,
  EyeOff,
  Sun,
  Moon,
  CheckCircle2,
  Zap,
  Layers,
  Coffee,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
      {/* Floating Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-200 hover:border-indigo-500 shadow-md backdrop-blur-md"
      >
        {theme === 'cream' ? (
          <>
            <Coffee className="w-3.5 h-3.5 text-[#6f4222]" />
            <span>Espresso Dark</span>
          </>
        ) : (
          <>
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Warm Cream</span>
          </>
        )}
      </button>

      {/* Left Brand & Editorial Showcase Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#2c1a10] via-[#3e2517] to-[#1e120b] border-r border-[#4f3120] p-14 flex-col justify-between relative overflow-hidden text-[#faf6f0]">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#b87a44]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-8 right-8 w-80 h-80 bg-[#e6ccb2]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3.5 relative z-10">
          <div className="h-11 w-11 rounded-2xl bg-[#b87a44] flex items-center justify-center font-display font-bold text-[#1a0f0a] text-lg shadow-lg">
            TF
          </div>
          <div>
            <span className="text-xl font-display font-bold tracking-tight text-[#faf6f0]">
              TaskFlow Pro
            </span>
            <span className="ml-2.5 text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#b87a44]/20 text-[#e8c39e] border border-[#b87a44]/40 font-semibold">
              Studio Edition
            </span>
          </div>
        </div>

        <div className="space-y-6 max-w-lg relative z-10 animate-panel">
          <h2 className="text-4xl font-display font-bold tracking-tight text-[#faf6f0] leading-[1.15]">
            Thoughtful structure for <span className="text-[#dfa167] italic">focused</span> work.
          </h2>
          <p className="text-sm text-[#d8c4b0] leading-relaxed">
            An editorial-grade workspace uniting Kanban boards, recurring schedules, and
            Pomodoro focus rituals—backed by PostgreSQL & Redis.
          </p>

          <div className="grid grid-cols-1 gap-3.5 pt-2">
            <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#faf6f0]/5 border border-[#faf6f0]/10 backdrop-blur-sm">
              <Zap className="w-5 h-5 text-[#dfa167] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#faf6f0]">Redis Cache-Aside Engine</p>
                <p className="text-xs text-[#cbb39c] mt-0.5">
                  Instantaneous board rendering with automatic cache invalidation and JWT revocation.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#faf6f0]/5 border border-[#faf6f0]/10 backdrop-blur-sm">
              <Layers className="w-5 h-5 text-[#e6ccb2] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#faf6f0]">Calm, Distraction-Free Views</p>
                <p className="text-xs text-[#cbb39c] mt-0.5">
                  Move seamlessly between List View, Drag-and-Drop Kanban, and Analytics.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-[#cbb39c] relative z-10">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#dfa167]" /> JWT + Refresh Rotation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#dfa167]" /> Role-Based Access Control
          </span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md space-y-6 animate-panel">
          <div className="lg:hidden flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center font-display font-bold text-white shadow">
              TF
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">TaskFlow Pro</h1>
              <p className="text-xs text-slate-400">PostgreSQL + Redis + JWT</p>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-slate-100">
              {mode === 'login' ? 'Welcome back' : 'Create your workspace'}
            </h2>
            <p className="text-xs text-slate-400 mt-1.5">
              {mode === 'login'
                ? 'Sign in to continue to your personal and team boards.'
                : 'First registered account automatically receives ADMIN privileges.'}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg ${
                mode === 'register'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 shadow-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold shadow-md flex items-center justify-center gap-2"
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In to Workspace'
                : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-400" /> PostgreSQL + Redis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-400" /> 256-bit Encrypted JWT
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
