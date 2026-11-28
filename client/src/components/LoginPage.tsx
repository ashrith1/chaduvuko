import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { Lock, User as UserIcon, ArrowRight, Eye, EyeOff, AlertCircle, Sparkles, UserPlus, LogIn, Check } from 'lucide-react';
import { api } from '../services/api';

interface LoginPageProps {
  users?: User[];
  onLogin: (user: User) => void;
  appTitle?: string;
  appBadge?: string;
}

const AVATAR_OPTIONS = ['🚀', '⚡', '📚', '🎯', '🧠', '🌟', '🏆', '💎', '💡', '🦁'];

export const LoginPage: React.FC<LoginPageProps> = ({
  onLogin,
  appTitle = 'Chaduvuko',
  appBadge = 'BIEAP 12th'
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login form state
  const [identifier, setIdentifier] = useState(() => localStorage.getItem('chaduvuko_saved_identifier') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAvatar, setRegAvatar] = useState('🚀');
  const [regTargetScore, setRegTargetScore] = useState('95%+');

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Clear errors on mode switch
  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
  }, [mode]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    const cleanPass = password.trim();

    if (!cleanId) {
      setError('Please enter your User ID or Username');
      return;
    }
    if (!cleanPass) {
      setError('Please enter your Password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await api.login(cleanId, cleanPass);
      if (rememberMe) {
        localStorage.setItem('chaduvuko_saved_identifier', cleanId);
      } else {
        localStorage.removeItem('chaduvuko_saved_identifier');
      }
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your User ID and Password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) {
      setError('Please enter your full name');
      return;
    }
    const cleanUser = regUsername.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (cleanUser.length < 3) {
      setError('User ID must be at least 3 characters (letters, numbers, underscores)');
      return;
    }
    if (regPassword.trim().length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const created = await api.register({
        name: regName.trim(),
        username: cleanUser,
        password: regPassword.trim(),
        avatar: regAvatar,
        targetScore: regTargetScore
      });
      setSuccessMsg(`Account created for ${created.name}! Logging in...`);
      setTimeout(() => {
        onLogin(created);
      }, 600);
    } catch (err: any) {
      setError(err.message || 'Registration failed. That User ID might already be in use.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040405] text-zinc-100 flex flex-col justify-center items-center p-4 selection:bg-zinc-800 selection:text-white">
      <div className="relative w-full max-w-sm sm:max-w-md space-y-5 z-10 animate-fade-in">
        {/* App Branding Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#101014] border border-white/[0.08] text-[10px] font-mono text-zinc-400 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span>{appBadge}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {appTitle}
          </h1>
          <p className="text-xs text-zinc-400 max-w-xs mx-auto">
            Class 12 Board Prep & Syllabus Blueprint Tracker
          </p>
        </div>

        {/* Minimalist Monochrome Auth Card */}
        <div className="mono-card rounded-3xl p-5 sm:p-7 shadow-xl space-y-4">
          {/* Mode Switcher Tabs */}
          <div className="flex bg-[#070709] p-1 rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
                mode === 'login'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
                mode === 'register'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {/* Error & Success Alerts */}
          {error && (
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.16] text-zinc-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-white" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-white/[0.06] border border-white/[0.18] text-white text-xs flex items-center gap-2 font-medium">
              <Check className="w-4 h-4 shrink-0 text-white" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* SIGN IN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              {/* User ID Field */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
                  <span>User ID or Username</span>
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. ashrith"
                  autoCapitalize="none"
                  autoComplete="username"
                  className="w-full bg-[#070709] border border-white/[0.08] focus:border-white/30 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-600 outline-none transition"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full bg-[#070709] border border-white/[0.08] focus:border-white/30 rounded-xl px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-white placeholder-zinc-600 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Option */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-2 text-zinc-400 hover:text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded bg-[#070709] border-white/20 text-white focus:ring-0"
                  />
                  <span className="text-[11px]">Remember my User ID</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 sm:py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-40 shadow-sm transition active-press flex items-center justify-center gap-2 mt-1"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* CREATE ACCOUNT / REGISTER FORM */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Full Name</label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Teja Swaroop"
                  className="w-full bg-[#070709] border border-white/[0.08] focus:border-white/30 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Custom User ID (Username)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">@</span>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    placeholder="choose_id"
                    autoCapitalize="none"
                    className="w-full bg-[#070709] border border-white/[0.08] focus:border-white/30 rounded-xl pl-8 pr-3.5 py-2 text-xs text-white placeholder-zinc-600 outline-none transition font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Password</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full bg-[#070709] border border-white/[0.08] focus:border-white/30 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 outline-none transition"
                />
              </div>

              {/* Avatar Picker */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Avatar Icon</label>
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setRegAvatar(av)}
                      className={`text-base p-1.5 rounded-xl border transition ${
                        regAvatar === av
                          ? 'bg-white/[0.15] border-white/40 scale-105'
                          : 'bg-[#070709] border-white/[0.06] hover:bg-white/[0.05]'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Score */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Target Score</label>
                <select
                  value={regTargetScore}
                  onChange={(e) => setRegTargetScore(e.target.value)}
                  className="w-full bg-[#070709] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-zinc-200 outline-none"
                >
                  <option value="98%+">98%+ (State Rank Track)</option>
                  <option value="95%+">95%+ (Distinction)</option>
                  <option value="90%+">90%+ (First Class)</option>
                  <option value="85%+">85%+</option>
                </select>
              </div>

              {/* Submit Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 sm:py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm bg-white text-zinc-950 hover:bg-zinc-200 shadow-sm transition active-press flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Create Account</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footnote */}
        <p className="text-center text-[10px] text-zinc-600 font-mono">
          Private & isolated accounts • Zero shared passwords
        </p>
      </div>
    </div>
  );
};
