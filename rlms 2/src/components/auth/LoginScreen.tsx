import React, { useState } from 'react';
import { BookOpen, Mail, Lock, Eye, EyeOff, LogIn, AlertCircle, ShieldCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import { Staff } from '../../types';
import {
  authenticateLibrarian,
  requestPasswordResetOtp,
  verifyPasswordResetOtpCode,
  resetPasswordWithSessionToken,
} from '../../lib/librarianAuth';

interface LoginScreenProps {
  existingLibrarians: Staff[];
  onLoginSuccess: (librarian: Staff, rememberMe: boolean) => void;
  onRequestRegisterSecond?: () => void;
  onRequestRegisterFirst?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  existingLibrarians = [],
  onLoginSuccess,
  onRequestRegisterSecond,
  onRequestRegisterFirst,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unregisteredEmailAttempt, setUnregisteredEmailAttempt] = useState<string | null>(null);
  
  // Forgot password modal state
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2 | 3 | 4>(1); // 1: Input email/phone, 2: OTP code, 3: New Password, 4: Success
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null);

  const count = existingLibrarians.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnregisteredEmailAttempt(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both email address and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await authenticateLibrarian(cleanEmail, password);
      if (result.success && result.user) {
        onLoginSuccess(result.user, rememberMe);
      } else {
        throw new Error('Authentication failed.');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      const errMsg = err.message || 'Authentication failed. Please verify your credentials.';
      setError(errMsg);
      if (errMsg.toLowerCase().includes('no registered librarian') || errMsg.toLowerCase().includes('not found')) {
        setUnregisteredEmailAttempt(cleanEmail);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectLibrarian = (lib: Staff) => {
    setEmail(lib.email);
    setError(null);
    setUnregisteredEmailAttempt(null);
  };

  const openForgotModal = (initialId?: string) => {
    setForgotModalOpen(true);
    setResetStep(1);
    setResetIdentifier(initialId || email || (existingLibrarians[0]?.email ?? ''));
    setOtpCode('');
    setDemoCode(null);
    setResetToken('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetError(null);
    setResetSuccessMsg(null);
    setMaskedPhone(null);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!resetIdentifier.trim()) {
      setResetError('Please enter your registered email address or phone number.');
      return;
    }

    setResetLoading(true);
    try {
      const data = await requestPasswordResetOtp(resetIdentifier);
      setResetSuccessMsg(data.message);
      if (data.maskedPhone) setMaskedPhone(data.maskedPhone);
      if ((data as any).demoCode) {
        setDemoCode((data as any).demoCode);
        setOtpCode((data as any).demoCode);
      }
      setResetStep(2);
    } catch (err: any) {
      console.error('OTP request error:', err);
      setResetError(err.message || 'Error requesting verification code.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setResetError('Please enter the complete 6-digit code sent to your WhatsApp.');
      return;
    }

    setResetLoading(true);
    try {
      const data = await verifyPasswordResetOtpCode(resetIdentifier, otpCode);
      setResetToken(data.resetToken);
      setResetStep(3);
    } catch (err: any) {
      console.error('OTP verification error:', err);
      setResetError(err.message || 'Verification failed.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!newPassword) {
      setResetError('Please enter a new password.');
      return;
    }

    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setResetLoading(true);
    try {
      await resetPasswordWithSessionToken(resetToken, newPassword);
      setResetStep(4);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setResetError(err.message || 'Password reset failed.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 selection:bg-[#0B4F8C] selection:text-white relative">
      {/* Subtle Background Art */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(11,79,140,0.25),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.15),_transparent_50%)] pointer-events-none" />

      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Top Header Branding */}
        <div className="bg-[#0B4F8C] p-6 text-white text-center relative">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <BookOpen className="w-6 h-6 text-amber-400" />
          </div>
          <h1 className="text-xl font-black tracking-tight uppercase">RYSA Library Management System</h1>
          <p className="text-xs text-blue-100 mt-1 font-semibold">Librarian Authentication Portal</p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold text-amber-300 border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{count} / 2 Librarian Accounts Active</span>
          </div>
        </div>

        {/* Registered Librarians Quick Pick */}
        {count > 0 && (
          <div className="px-6 pt-5 pb-2 bg-slate-50/70 border-b border-slate-100">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Select Registered Librarian
            </p>
            <div className="grid grid-cols-1 gap-2">
              {existingLibrarians.map((lib) => {
                const isSelected = email.toLowerCase() === lib.email.toLowerCase();
                return (
                  <button
                    key={lib.id}
                    type="button"
                    onClick={() => selectLibrarian(lib)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-50/80 border-[#0B4F8C] ring-2 ring-[#0B4F8C]/15 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#0B4F8C]/10 text-[#0B4F8C] flex items-center justify-center font-black text-xs shrink-0">
                        {lib.avatarUrl ? (
                          <img src={lib.avatarUrl} alt={lib.fullName} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          lib.fullName.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-extrabold text-slate-900 leading-none truncate">
                          {lib.fullName}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                          {lib.email}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      {lib.gender}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
              
              {/* Contextual Action Shortcut */}
              <div className="flex items-center gap-2 pt-1 border-t border-red-100 text-[11px]">
                {unregisteredEmailAttempt && count < 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (count === 0 && onRequestRegisterFirst) onRequestRegisterFirst();
                      else if (onRequestRegisterSecond) onRequestRegisterSecond();
                    }}
                    className="font-extrabold text-[#0B4F8C] hover:underline"
                  >
                    + Register {unregisteredEmailAttempt}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openForgotModal(email)}
                  className="font-extrabold text-slate-700 hover:text-[#0B4F8C] underline"
                >
                  Forgot Password?
                </button>
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="e.g. librarian@rysa.edu"
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <button
                type="button"
                onClick={() => openForgotModal(email)}
                className="text-[11px] font-bold text-[#0B4F8C] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Enter password"
                className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-[#0B4F8C] rounded-md border-slate-300 focus:ring-[#0B4F8C]"
              />
              <span className="text-xs font-bold text-slate-600">Keep me logged in</span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Login to RLMS</span>
              </>
            )}
          </button>

          {/* Initial Setup Prompt when 0 accounts exist */}
          {count === 0 && (
            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-500 font-medium mb-1.5">
                No librarian accounts have been registered yet.
              </p>
              {onRequestRegisterFirst && (
                <button
                  type="button"
                  onClick={onRequestRegisterFirst}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Create Primary Librarian Account</span>
                </button>
              )}
            </div>
          )}

          {/* Option to create 2nd account if count === 1 */}
          {count === 1 && onRequestRegisterSecond && (
            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-500 font-medium">1 of 2 Librarian accounts is registered.</p>
              <button
                type="button"
                onClick={onRequestRegisterSecond}
                className="mt-1 text-xs font-extrabold text-[#0B4F8C] hover:underline inline-flex items-center gap-1"
              >
                <span>Register 2nd Librarian Account</span>
                <span>→</span>
              </button>
            </div>
          )}

          {count >= 2 && (
            <div className="pt-2 text-center text-[11px] font-bold text-slate-400">
              Maximum librarian limit reached (2/2).
            </div>
          )}
        </form>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#0B4F8C] flex items-center justify-center font-bold">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">Account Recovery</h3>
                <p className="text-[11px] text-slate-500 font-medium">Reset Librarian Password</p>
              </div>
            </div>

            {resetError && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{resetError}</span>
              </div>
            )}

            {/* Step 1: Request Code */}
            {resetStep === 1 && (
              <form onSubmit={handleRequestOtp} className="space-y-3">
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  Enter your registered librarian <strong>email address</strong> or <strong>phone number</strong>.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email or Phone Number</label>
                  <input
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="e.g. librarian@rysa.edu or +254712345678"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
                  />
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    {resetLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>Generate OTP</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Verify Code */}
            {resetStep === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-[#0B4F8C] space-y-1">
                  <p className="font-bold">Verification Code Dispatched</p>
                  <p className="text-[11px] text-slate-600">
                    {resetSuccessMsg || `A 6-digit code was sent for account (${maskedPhone || resetIdentifier}).`}
                  </p>
                  {demoCode && (
                    <div className="mt-2 p-2 rounded-lg bg-white border border-blue-200 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">Verification Code:</span>
                      <span className="font-mono font-black text-[#0B4F8C] tracking-widest text-sm">{demoCode}</span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Enter 6-Digit Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-3 py-2 text-center text-base tracking-widest font-mono font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20"
                  />
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetStep(1)}
                    className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-2 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    {resetLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>Verify Code</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Enter New Password */}
            {resetStep === 3 && (
              <form onSubmit={handleSetNewPassword} className="space-y-3">
                <p className="text-xs text-slate-600 font-medium">
                  Verification successful. Enter your new account password below.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
                  />
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    {resetLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>Save New Password</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 4: Success */}
            {resetStep === 4 && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-3">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Password Reset Successfully!</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                  Your librarian account password has been updated securely. You can now log into RLMS using your new password.
                </p>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all"
                >
                  Return to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
