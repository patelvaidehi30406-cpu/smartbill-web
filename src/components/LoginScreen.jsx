import React, { useState } from 'react';
import { Phone, Mail, Lock, ShieldCheck, Sparkles, Key } from 'lucide-react';

export default function LoginScreen({ onLoginSuccess }) {
  const [isEmail, setIsEmail] = useState(false);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestOtp = (e) => {
    e.preventDefault();
    if (mobile.length !== 10) return alert('Please enter a valid 10-digit mobile number!');
    
    setIsLoading(true);
    setTimeout(() => {
      setIsOtpSent(true);
      setIsLoading(false);
    }, 1200);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp.length !== 6) return alert('Please enter the 6-digit verification code!');
    
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess();
    }, 1000);
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return alert('Please enter your email and password!');
    
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess();
    }, 1000);
  };

  return (
    <div className="slide-in flex flex-col justify-center min-h-full py-6">
      {/* Brand Logo header */}
      <div className="flex flex-col items-center mb-8">
        <div className="bg-sky-100 dark:bg-sky-950 p-4 rounded-3xl text-sky-500 mb-3 shadow-md pulse-glow">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">SmartBill Pro</h2>
        <span className="text-[10px] text-sky-500 font-bold uppercase tracking-wider mt-1">India Business Manager</span>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-6 text-xs font-semibold">
        <button 
          onClick={() => { setIsEmail(false); setIsOtpSent(false); }}
          className={`flex-1 py-2 rounded-lg transition-all ${!isEmail ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500'}`}
        >
          Mobile Number + OTP
        </button>
        <button 
          onClick={() => setIsEmail(true)}
          className={`flex-1 py-2 rounded-lg transition-all ${isEmail ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500'}`}
        >
          Email & Password
        </button>
      </div>

      {/* FORM CONTEXT */}
      {isEmail ? (
        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500">Business Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@mybusiness.in"
                required
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-500">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="pl-10"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="btn-primary w-full mt-2 py-3.5"
          >
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          {!isOtpSent ? (
            <form onSubmit={handleRequestOtp} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500">10-Digit Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input 
                    type="tel" 
                    maxLength="10"
                    pattern="[0-9]{10}"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="98765 43210"
                    required
                    className="pl-10 text-base tracking-wider font-semibold"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="btn-primary w-full mt-2 py-3.5"
              >
                {isLoading ? 'Sending SMS...' : 'Request OTP Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
              <div className="text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                A 6-digit OTP code has been sent to <span className="font-bold text-slate-700 dark:text-slate-200">+91 {mobile}</span>. Enter code below to sign in.
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500">Enter OTP Verification Code</label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input 
                    type="text" 
                    maxLength="6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    required
                    className="pl-10 text-center font-bold text-lg tracking-widest"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="btn-primary w-full mt-2 py-3.5"
              >
                {isLoading ? 'Verifying OTP...' : 'Verify & Log In'}
              </button>

              <button 
                type="button"
                onClick={() => setIsOtpSent(false)}
                className="text-xs text-sky-500 hover:underline text-center"
              >
                Change Mobile Number
              </button>
            </form>
          )}
        </div>
      )}

      {/* Security footer disclaimer */}
      <div className="text-[10px] text-center text-slate-400 mt-12 flex items-center justify-center gap-1.5">
        <Sparkles className="w-3 h-3 text-sky-400" /> End-to-end encrypted daily cloud backup sync
      </div>
    </div>
  );
}
