import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ReceiptText, ShieldCheck, Zap, TrendingUp } from 'lucide-react';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

export default function AuthPage() {
  const { signUpWithEmail, signInWithEmail, signInWithGoogle } = useContext(AppContext);
  const [mode, setMode] = useState('signup');
  const [animating, setAnimating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const switchMode = (next) => {
    if (animating || next === mode) return;
    setAnimating(true);
    setError('');
    setTimeout(() => { setMode(next); setAnimating(false); }, 320);
  };

  const handleGoogle = async () => {
    setGoogleLoading(true); setError('');
    await new Promise(r => setTimeout(r, 800));
    const r = signInWithGoogle(`Google User ${Math.floor(Math.random()*1000)}`, `user${Date.now()}@gmail.com`);
    if (!r.success) setError(r.error);
    setGoogleLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setError(''); 
    
    // Clean inputs
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    // 1. Common Email Format Validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address (e.g., example@domain.com).');
      return;
    }

    // 2. Common Password Length Validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    // 3. Signup Specific validations
    if (mode === 'signup') {
      if (trimmedName.length < 2) {
        setError('Please enter your real full name (at least 2 characters).');
        return;
      }
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    let res;
    if (mode === 'signup') {
      res = signUpWithEmail(trimmedName, trimmedEmail, password);
    } else {
      res = signInWithEmail(trimmedEmail, password);
    }
    if (!res.success) setError(res.error);
    setLoading(false);
  };

  return (
    <div className="auth-bg">
      {/* Animated blobs */}
      <div className="auth-blob w-96 h-96 bg-sky-400 -top-24 -left-24" style={{animationDelay:'0s'}} />
      <div className="auth-blob w-72 h-72 bg-sky-300 -bottom-16 -right-16" style={{animationDelay:'2.5s'}} />
      <div className="auth-blob w-48 h-48 bg-amber-200 bottom-16 left-24" style={{animationDelay:'4s'}} />

      <div className="auth-card animate-slide-up">

        {/* ── LEFT PANEL ── */}
        <div className="auth-left">
          {/* Floating shapes */}
          <div className="auth-shape w-20 h-20 top-14 -right-6" style={{animation:'shape 6s ease-in-out infinite'}} />
          <div className="auth-shape w-10 h-10 top-44 right-12" style={{opacity:0.25, animation:'shape 8s ease-in-out infinite reverse'}} />
          <div className="auth-shape w-14 h-14 bottom-24 -left-3" style={{opacity:0.2, animation:'shape 7s ease-in-out infinite'}} />
          <div className="auth-shape w-8 h-8 bottom-48 right-8" style={{animation:'shape 5s ease-in-out infinite reverse'}} />

          {/* Brand */}
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:'rgba(255,255,255,0.2)'}}>
              <ReceiptText size={18} />
            </div>
            <div>
              <p className="font-black text-base" style={{fontFamily:'Outfit,sans-serif'}}>SmartBill Pro</p>
              <p className="text-[10px] font-semibold opacity-70 tracking-wider uppercase">India • GST Platform</p>
            </div>
          </div>

          {/* Headline */}
          <div className="relative z-10">
            {mode === 'signup' ? (
              <>
                <h2 className="text-3xl font-black leading-tight mb-3" style={{fontFamily:'Outfit,sans-serif'}}>
                  Welcome Back!
                </h2>
                <p className="text-sm opacity-80 leading-relaxed mb-6">
                  Already have an account? Sign in and continue managing your business.
                </p>
                <button
                  onClick={() => switchMode('signin')}
                  className="auth-panel-switch-btn"
                >
                  SIGN IN <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-black leading-tight mb-3" style={{fontFamily:'Outfit,sans-serif'}}>
                  Hello, Friend!
                </h2>
                <p className="text-sm opacity-80 leading-relaxed mb-6">
                  New here? Register in seconds and start creating professional GST invoices.
                </p>
                <button
                  onClick={() => switchMode('signup')}
                  className="auth-panel-switch-btn"
                >
                  SIGN UP <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>

          {/* Features */}
          <div className="relative z-10 flex flex-col gap-2">
            {[
              [ShieldCheck, 'GST-compliant Tax Invoices'],
              [Zap, 'Instant Print to Any Printer'],
              [TrendingUp, 'Billing History & Reports'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-2.5 text-xs font-semibold opacity-75">
                <Icon size={12} />
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className={`auth-right${animating ? ' animating' : ''}`}>
          <div className="w-full max-w-sm">

            <h1 className="text-center text-2xl font-black text-sky-500 mb-1" style={{fontFamily:'Outfit,sans-serif'}}>
              {mode === 'signup' ? 'Create Account' : 'Sign In'}
            </h1>
            <p className="text-center text-xs text-slate-400 font-medium mb-7">
              {mode === 'signup' ? 'Join thousands of Indian businesses using SmartBill' : 'Welcome back! Sign in to your account'}
            </p>

            {/* Google */}
            <button className="auth-social-btn mb-5" onClick={handleGoogle} disabled={googleLoading}>
              {googleLoading
                ? <span className="spinner" />
                : <><GoogleIcon /><span>Continue with Google</span></>
              }
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">or use email</span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              {mode === 'signup' && (
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                  <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="auth-input" required />
                </div>
              )}

              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} className="auth-input" required />
              </div>

              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Password (min 6 chars)"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="auth-input pr-11"
                  required minLength={6}
                />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-2.5 text-xs font-semibold">
                  {error}
                </div>
              )}

              <button type="submit" className="auth-submit mt-1" disabled={loading}>
                {loading
                  ? <span className="spinner spinner-white mx-auto" />
                  : (mode === 'signup' ? 'SIGN UP' : 'SIGN IN')
                }
              </button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-5">
              {mode === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
              <button
                onClick={() => switchMode(mode === 'signup' ? 'signin' : 'signup')}
                className="text-sky-500 font-bold hover:text-sky-600 underline underline-offset-2"
              >
                {mode === 'signup' ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>

      </div>

      {/* Inline styles for auth-specific animations */}
      <style>{`
        @keyframes blob { from{transform:translate(0,0) scale(1)} to{transform:translate(30px,20px) scale(1.08)} }
        @keyframes shape { 0%,100%{transform:rotate(45deg) translateY(0)} 50%{transform:rotate(45deg) translateY(-12px)} }
        .auth-panel-switch-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 28px; border-radius: 50px;
          border: 2px solid rgba(255,255,255,0.7);
          background: transparent; color: white;
          font-family: 'Outfit', sans-serif; font-weight: 700;
          font-size: 12px; letter-spacing: 0.1em; cursor: pointer;
          transition: all 0.2s;
        }
        .auth-panel-switch-btn:hover {
          background: rgba(255,255,255,0.15); border-color: white; transform: translateX(3px);
        }
      `}</style>
    </div>
  );
}
