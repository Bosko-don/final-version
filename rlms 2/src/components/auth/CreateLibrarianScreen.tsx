import React, { useState } from 'react';
import { BookOpen, User, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { Staff } from '../../types';
import { registerLibrarianAccount } from '../../lib/librarianAuth';

interface CreateLibrarianScreenProps {
  existingLibrarians: Staff[];
  onCreated: (librarian: Staff) => void;
  onCancel?: () => void;
  isInitialSetup?: boolean;
}

export const CreateLibrarianScreen: React.FC<CreateLibrarianScreenProps> = ({
  existingLibrarians,
  onCreated,
  onCancel,
  isInitialSetup = false,
}) => {
  const count = existingLibrarians.length;
  
  // Determine forced gender if 1 account exists
  let forcedGender: 'Male' | 'Female' | null = null;
  if (count === 1) {
    forcedGender = existingLibrarians[0].gender === 'Male' ? 'Female' : 'Male';
  }

  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>(forcedGender || 'Male');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter the full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter a password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const selectedGender = forcedGender || gender;

    setLoading(true);
    try {
      const result = await registerLibrarianAccount({
        fullName,
        gender: selectedGender,
        email,
        phone,
        password,
        confirmPassword,
        avatarUrl,
      });

      if (result.success && result.user) {
        onCreated(result.user);
      } else {
        throw new Error(result.error || 'Failed to create librarian account.');
      }
    } catch (err: any) {
      console.error('Registration failed:', err);
      setError(err.message || 'Failed to create librarian account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 selection:bg-[#0B4F8C] selection:text-white">
      {/* Subtle Background Art */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(11,79,140,0.25),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.15),_transparent_50%)] pointer-events-none" />

      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Header Branding */}
        <div className="bg-[#0B4F8C] p-6 text-white text-center relative">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <BookOpen className="w-6 h-6 text-amber-400" />
          </div>
          <h1 className="text-xl font-black tracking-tight uppercase">RYSA Library Management System</h1>
          <p className="text-xs text-blue-100 mt-1 font-medium">
            {isInitialSetup ? 'Initial System Setup — Create First Librarian Account' : 'Register Second Librarian Account'}
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold text-amber-300 border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{count === 0 ? '0 / 2 Accounts Used' : '1 / 2 Accounts Used'}</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Indicator (Locked) */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0B4F8C]" />
              <span className="font-bold text-slate-700">Assigned System Role:</span>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-[#0B4F8C] text-white font-extrabold text-[11px]">
              Librarian
            </span>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Samuel Ombaso"
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
              />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Gender <span className="text-red-500">*</span>
            </label>
            {forcedGender ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium flex items-center justify-between">
                <div>
                  <span className="font-bold">Required Gender: </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-200 font-extrabold text-amber-950">
                    {forcedGender}
                  </span>
                </div>
                <span className="text-[10px] text-amber-700">Enforces 1 Male + 1 Female Structure</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('Male')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    gender === 'Male'
                      ? 'bg-[#0B4F8C] text-white border-[#0B4F8C] shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('Female')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    gender === 'Female'
                      ? 'bg-[#0B4F8C] text-white border-[#0B4F8C] shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Female
                </button>
              </div>
            )}
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="librarian@rysa.edu"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 700 000000"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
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

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Profile Photo (Optional) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Profile Photo URL (Optional)</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B4F8C]/20 font-medium"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-all"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Create Librarian Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
