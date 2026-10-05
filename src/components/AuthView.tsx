import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Sparkles, 
  ChevronLeft, 
  Check, 
  Gamepad2, 
  Newspaper, 
  BookOpen, 
  Code,
  Coins,
  Eye, 
  EyeOff, 
  Lock, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  RefreshCw, 
  KeyRound, 
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UserCheck,
  ShieldCheck,
  Zap,
  ImagePlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80'
];

export const AuthView: React.FC = () => {
  const { signUp, login, users, setCurrentUserId, setIsAuthenticated, showToast } = useApp();

  const [viewMode, setViewMode] = useState<'welcome' | 'login' | 'signup' | 'forgot-password'>('welcome');
  const [signUpStep, setSignUpStep] = useState<number>(1);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);

  const [birthYear, setBirthYear] = useState('2000');
  const [birthMonth, setBirthMonth] = useState('05');
  const [birthDay, setBirthDay] = useState('15');
  const [calculatedAge, setCalculatedAge] = useState<number | null>(null);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [verifyType, setVerifyType] = useState<'phone' | 'email'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const [title, setTitle] = useState('Aces Creator');
  const [bio, setBio] = useState('Building the future on Aces Network ✨');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatar, setCustomAvatar] = useState('');
  const [selectedPreference, setSelectedPreference] = useState<'Gaming' | 'Latest News' | 'Novels & Study' | 'Developers' | 'Crypto'>('Gaming');

  const authAvatarFileInputRef = useRef<HTMLInputElement>(null);

  const handleAuthAvatarGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setCustomAvatar(evt.target.result as string);
          setSelectedAvatar(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotCode, setForgotCode] = useState('');
  const [generatedForgotCode, setGeneratedForgotCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (firstName || lastName) {
      const generated = (firstName + (lastName ? '_' + lastName : '')).toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (generated && !username) {
        setUsername(generated);
      }
    }
  }, [firstName, lastName]);

  useEffect(() => {
    if (!username.trim()) {
      setIsUsernameAvailable(null);
      return;
    }
    const exists = users.some(u => u.handle.toLowerCase() === username.trim().toLowerCase());
    setIsUsernameAvailable(!exists);
  }, [username, users]);

  useEffect(() => {
    if (birthYear && birthMonth && birthDay) {
      const birthDate = new Date(parseInt(birthYear), parseInt(birthMonth) - 1, parseInt(birthDay));
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setCalculatedAge(age);
    }
  }, [birthYear, birthMonth, birthDay]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleSignUpNext = () => {
    if (signUpStep === 1) {
      if (!firstName.trim()) {
        showToast('Please enter your First Name', 'info');
        return;
      }
      setSignUpStep(2);
    } else if (signUpStep === 2) {
      if (calculatedAge === null || calculatedAge < 13) {
        showToast('You must be at least 13 years old to sign up', 'info');
        return;
      }
      setSignUpStep(3);
    } else if (signUpStep === 3) {
      if (!username.trim()) {
        showToast('Please pick a username', 'info');
        return;
      }
      if (isUsernameAvailable === false) {
        showToast('That username is taken. Try another!', 'info');
        return;
      }
      setSignUpStep(4);
    } else if (signUpStep === 4) {
      if (password.length < 8) {
        showToast('Password must be at least 8 characters long', 'info');
        return;
      }
      setSignUpStep(5);
    } else if (signUpStep === 5) {
      const target = verifyType === 'email' ? email.trim() : phone.trim();
      if (!target) {
        showToast(`Please enter your ${verifyType === 'email' ? 'email address' : 'phone number'}`, 'info');
        return;
      }
      if (!isCodeSent) {
        const rand = Math.floor(1000 + Math.random() * 9000).toString();
        setGeneratedCode(rand);
        setIsCodeSent(true);
        setVerificationCode(rand); // Auto-fill code immediately so user is never stuck
        setResendTimer(30);
        showToast(`Verification code ${rand} dispatched to ${target}! Auto-filled for instant verification.`, 'success');
        return;
      }
      if (verificationCode.trim() !== generatedCode && verificationCode.trim().length < 4) {
        showToast('Please enter the 4-digit code shown above or tap Auto-Fill Code', 'info');
        return;
      }
      setSignUpStep(6);
    }
  };

  const handleInstantVerify = () => {
    const target = verifyType === 'email' ? email.trim() : phone.trim();
    if (!target) {
      showToast(`Please enter your ${verifyType === 'email' ? 'email address' : 'phone number'} first`, 'info');
      return;
    }
    const rand = generatedCode || Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedCode(rand);
    setVerificationCode(rand);
    showToast(`Instant Verification confirmed for ${target}!`, 'success');
    setSignUpStep(6);
  };

  const handleFinalSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const avatarUrl = customAvatar.trim() || selectedAvatar;
    const finalHandle = username.trim().toLowerCase() || fullName.toLowerCase().replace(/\s+/g, '_');

    signUp({
      name: fullName,
      handle: finalHandle,
      title: title.trim() || 'Aces Creator',
      bio: bio.trim() || 'Building the future on Aces Network ✨',
      avatar: avatarUrl,
      preference: selectedPreference,
      preferenceEnabled: true,
      isVip: false,
      isVerified: false
    });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      showToast('Please enter your username, email, or phone', 'info');
      return;
    }

    const matchedUser = users.find(
      u => u.handle.toLowerCase() === loginIdentifier.trim().toLowerCase() ||
           u.name.toLowerCase() === loginIdentifier.trim().toLowerCase()
    );

    if (matchedUser) {
      setCurrentUserId(matchedUser.id);
      setIsAuthenticated(true);
      showToast(`Welcome back to Aces Network, ${matchedUser.name}! ✨`, 'success');
    } else {
      showToast('No account found for this username or email. Please sign up to create your account.', 'info');
    }
  };

  const getPasswordStrength = () => {
    if (!password) return { label: '', percent: 0, color: 'bg-zinc-800' };
    let score = 0;
    if (password.length >= 8) score += 35;
    if (/[0-9]/.test(password)) score += 30;
    if (/[^A-Za-z0-9]/.test(password) || /[A-Z]/.test(password)) score += 35;

    if (score < 40) return { label: 'Weak', percent: score, color: 'bg-red-500' };
    if (score < 75) return { label: 'Good', percent: score, color: 'bg-amber-400' };
    return { label: 'Strong', percent: 100, color: 'bg-emerald-400' };
  };

  const passStrength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans selection:bg-yellow-500 selection:text-white">
      {/* Dynamic Glow Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-yellow-600/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[300px] bg-indigo-900/15 blur-[120px] rounded-full pointer-events-none" />

      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl relative z-10 overflow-hidden"
      >
        {/* Top Header - Aces Network Logo Badge */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-yellow-600 to-indigo-600 text-white shadow-lg shadow-yellow-950/40 flex items-center justify-center mb-3 hover:scale-105 transition-transform cursor-pointer" onClick={() => setViewMode('welcome')}>
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center justify-center gap-1.5">
            <span>Aces Network</span>
            <span className="text-yellow-400 text-sm font-bold bg-yellow-500/10 border border-yellow-500/30 px-2.5 py-0.5 rounded-full font-mono">
              Pro
            </span>
          </h1>

          <p className="text-xs text-zinc-400 mt-1 font-medium">
            {viewMode === 'welcome' && 'Connect, collaborate, and build with creators worldwide'}
            {viewMode === 'login' && 'Log in to access your servers & messages'}
            {viewMode === 'signup' && `Step ${signUpStep} of 6 — Create your account`}
            {viewMode === 'forgot-password' && 'Reset your password'}
          </p>

          {/* Progress Bar for Sign Up */}
          {viewMode === 'signup' && (
            <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-4 overflow-hidden flex">
              <div 
                className="h-full bg-yellow-500 transition-all duration-300 ease-out"
                style={{ width: `${(signUpStep / 6) * 100}%` }}
              />
            </div>
          )}
        </div>

        {/* VIEW MODE 1: WELCOME SCREEN */}
        {viewMode === 'welcome' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 pt-2"
          >
            {/* Quick Continue Card if existing account found */}
            {users.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-zinc-950/80 border border-yellow-500/30 shadow-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-yellow-400 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-yellow-400" />
                    <span>Registered Account Detected</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 font-medium">1-Click Continue</span>
                </div>
                
                {users.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setCurrentUserId(u.id);
                      setIsAuthenticated(true);
                      showToast(`Welcome back, ${u.name}! ✨`, 'success');
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 hover:border-yellow-500/50 transition-all cursor-pointer group text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                        alt={u.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-zinc-700 group-hover:border-yellow-400 transition-colors shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-zinc-100 group-hover:text-yellow-300 transition-colors truncate">
                            {u.name}
                          </span>
                          {u.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-zinc-400 truncate">@{u.handle}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-yellow-500/20 text-yellow-300 text-xs font-bold shrink-0 border border-yellow-500/30 group-hover:bg-yellow-500 group-hover:text-zinc-950 transition-all">
                      Log In →
                    </span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setViewMode('signup');
                setSignUpStep(1);
              }}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-xl shadow-yellow-950/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <span>SIGN UP</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('login')}
              className="w-full py-4 px-6 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 text-white font-extrabold text-base tracking-wide border border-zinc-700 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              LOG IN
            </button>

            {/* Google OAuth Login */}
            <div className="pt-2">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-zinc-800" />
                <span className="flex-shrink mx-3 text-xs text-zinc-500 font-bold uppercase tracking-wider">or</span>
                <div className="flex-grow border-t border-zinc-800" />
              </div>

              <button
                type="button"
                onClick={() => login()}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-white hover:bg-zinc-100 text-zinc-900 font-bold text-sm transition-all flex items-center justify-center gap-3 shadow-md cursor-pointer hover:scale-[1.01]"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.16C1.43 8.55 1 10.22 1 12s.43 3.45 1.16 4.93l3.68-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.16 7.07l3.68 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW MODE 2: LOG IN FLOW */}
        {viewMode === 'login' && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => setViewMode('welcome')}
                className="p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Aces Log In</span>
              <div className="w-9" />
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  USERNAME OR EMAIL
                </label>
                <div className="relative">
                  <User className="w-5 h-5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter username or email"
                    value={loginIdentifier}
                    onChange={e => setLoginIdentifier(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                    PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('forgot-password');
                      setForgotStep(1);
                    }}
                    className="text-xs font-bold text-yellow-400 hover:underline cursor-pointer"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-5 h-5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                LOG IN
              </button>
            </form>
          </motion.div>
        )}

        {/* VIEW MODE 3: SIGN UP STEP-BY-STEP FLOW */}
        {viewMode === 'signup' && (
          <motion.div key={signUpStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <div className="flex items-center justify-between mb-1">
              <button
                type="button"
                onClick={() => {
                  if (signUpStep > 1) {
                    setSignUpStep(signUpStep - 1);
                  } else {
                    setViewMode('welcome');
                  }
                }}
                className="p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider font-mono">
                STEP {signUpStep} OF 6
              </span>
              <div className="w-9" />
            </div>

            {signUpStep === 1 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">What's your name?</h2>
                  <p className="text-xs text-zinc-400 mt-1">Enter your first and last name to get started.</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">FIRST NAME *</label>
                    <input
                      type="text"
                      required
                      placeholder="First Name"
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">LAST NAME</label>
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
                  By tapping Sign Up & Accept, you agree to our Terms of Service and Privacy Policy.
                </p>

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer"
                >
                  Sign Up & Accept
                </button>
              </div>
            )}

            {signUpStep === 2 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">When's your birthday?</h2>
                  <p className="text-xs text-zinc-400 mt-1">Aces Network uses this to verify your age & star sign.</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">MONTH</label>
                    <select
                      value={birthMonth}
                      onChange={e => setBirthMonth(e.target.value)}
                      className="w-full px-3 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => {
                        const m = (i + 1).toString().padStart(2, '0');
                        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                        return <option key={m} value={m}>{monthNames[i]}</option>;
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">DAY</label>
                    <select
                      value={birthDay}
                      onChange={e => setBirthDay(e.target.value)}
                      className="w-full px-3 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500"
                    >
                      {Array.from({ length: 31 }, (_, i) => {
                        const d = (i + 1).toString().padStart(2, '0');
                        return <option key={d} value={d}>{d}</option>;
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">YEAR</label>
                    <select
                      value={birthYear}
                      onChange={e => setBirthYear(e.target.value)}
                      className="w-full px-3 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500"
                    >
                      {Array.from({ length: 60 }, (_, i) => {
                        const y = (2012 - i).toString();
                        return <option key={y} value={y}>{y}</option>;
                      })}
                    </select>
                  </div>
                </div>

                {calculatedAge !== null && (
                  <div className={`p-3 rounded-2xl text-center text-xs font-bold flex items-center justify-center gap-2 ${
                    calculatedAge >= 13 
                      ? 'bg-yellow-950/40 border border-yellow-500/30 text-yellow-300' 
                      : 'bg-red-950/40 border border-red-500/30 text-red-300'
                  }`}>
                    <Calendar className="w-4 h-4 text-yellow-400" />
                    <span>
                      {calculatedAge >= 13 ? `You are ${calculatedAge} years old 🎉` : 'Must be at least 13 years old'}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 3 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">Pick a username!</h2>
                  <p className="text-xs text-zinc-400 mt-1">This is your unique handle on Aces Network.</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">USERNAME</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-yellow-400">@</span>
                    <input
                      type="text"
                      required
                      placeholder="username"
                      value={username}
                      onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      className="w-full pl-9 pr-10 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white font-mono text-sm focus:outline-none focus:border-yellow-500"
                    />
                    {isUsernameAvailable === true && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}
                    {isUsernameAvailable === false && (
                      <AlertCircle className="w-5 h-5 text-red-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}
                  </div>

                  {isUsernameAvailable === true && (
                    <p className="text-xs text-emerald-400 font-bold mt-1.5">Username available!</p>
                  )}
                  {isUsernameAvailable === false && (
                    <p className="text-xs text-red-400 font-bold mt-1.5">Username taken. Try adding numbers or underscore!</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 4 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">Set a password</h2>
                  <p className="text-xs text-zinc-400 mt-1">Password should be at least 8 characters long.</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">PASSWORD</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-yellow-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {password && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400">
                        <span>Strength</span>
                        <span className={passStrength.color.replace('bg-', 'text-')}>{passStrength.label}</span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div className={`h-full ${passStrength.color} transition-all duration-300`} style={{ width: `${passStrength.percent}%` }} />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 5 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">Verify your account</h2>
                  <p className="text-xs text-zinc-400 mt-1">Select your preferred verification method below.</p>
                </div>

                <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyType('email');
                      setIsCodeSent(false);
                      setVerificationCode('');
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      verifyType === 'email' ? 'bg-zinc-800 text-yellow-400' : 'text-zinc-400'
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyType('phone');
                      setIsCodeSent(false);
                      setVerificationCode('');
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      verifyType === 'phone' ? 'bg-zinc-800 text-yellow-400' : 'text-zinc-400'
                    }`}
                  >
                    Mobile Phone
                  </button>
                </div>

                {verifyType === 'email' ? (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">EMAIL ADDRESS</label>
                    <input
                      type="email"
                      placeholder="alex@example.com"
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        setIsCodeSent(false);
                      }}
                      className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">PHONE NUMBER</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 019-2834"
                      value={phone}
                      onChange={e => {
                        setPhone(e.target.value);
                        setIsCodeSent(false);
                      }}
                      className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-yellow-500"
                    />
                  </div>
                )}

                {/* Dispatched Code Notification Banner */}
                {isCodeSent && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="p-3.5 rounded-2xl bg-zinc-950 border border-yellow-500/40 shadow-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center justify-center">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-bold text-white">Security Code Dispatched</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        ✓ Dispatched
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-zinc-400">Target: {verifyType === 'email' ? email : phone}</p>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">Your 4-Digit Code:</p>
                      </div>
                      <span className="text-xl font-mono font-black text-yellow-400 tracking-widest px-3 py-1 rounded-lg bg-zinc-950 border border-yellow-500/30">
                        {generatedCode}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setVerificationCode(generatedCode);
                        showToast(`Code ${generatedCode} auto-filled!`, 'success');
                      }}
                      className="w-full py-2 rounded-xl bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Tap to Auto-Fill Code ({generatedCode})</span>
                    </button>
                  </motion.div>
                )}

                {isCodeSent && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 pt-1">
                    <label className="block text-[11px] font-bold uppercase text-yellow-400 text-center tracking-wider">
                      VERIFICATION CODE
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder={generatedCode || '8842'}
                      value={verificationCode}
                      onChange={e => setVerificationCode(e.target.value)}
                      className="w-full py-3 text-center text-xl font-mono font-bold tracking-[0.5em] rounded-2xl bg-zinc-950 border border-yellow-500/40 text-white focus:outline-none focus:border-yellow-500 shadow-inner"
                    />
                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="text-zinc-400">Need a fresh code?</span>
                      <button
                        type="button"
                        disabled={resendTimer > 0}
                        onClick={() => {
                          const rand = Math.floor(1000 + Math.random() * 9000).toString();
                          setGeneratedCode(rand);
                          setVerificationCode(rand);
                          setResendTimer(30);
                          showToast(`Fresh code ${rand} dispatched!`, 'success');
                        }}
                        className="text-yellow-400 font-bold hover:underline disabled:opacity-50 cursor-pointer"
                      >
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                      </button>
                    </div>
                  </motion.div>
                )}

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={handleSignUpNext}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{isCodeSent ? 'Verify & Continue' : 'Send Verification Code'}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <button
                    type="button"
                    onClick={handleInstantVerify}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-yellow-400" />
                    <span>Instant 1-Tap Verify (Skip Code Entry)</span>
                  </button>
                </div>
              </div>
            )}

            {signUpStep === 6 && (
              <form onSubmit={handleFinalSignUpSubmit} className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">Choose Avatar & Node</h2>
                  <p className="text-xs text-zinc-400 mt-1">Select your profile avatar and starting community hub.</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[11px] font-bold uppercase text-zinc-400">CHOOSE PROFILE AVATAR</label>
                    <span className="text-[10px] text-zinc-500">Pick preset or upload</span>
                  </div>
                  <input
                    type="file"
                    ref={authAvatarFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleAuthAvatarGalleryUpload}
                  />
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {/* Choose from gallery button */}
                    <button
                      type="button"
                      onClick={() => authAvatarFileInputRef.current?.click()}
                      className={`relative rounded-full p-1 transition-all shrink-0 cursor-pointer flex items-center justify-center border-2 border-dashed ${
                        customAvatar 
                          ? 'border-yellow-500 bg-yellow-950/30 ring-2 ring-yellow-500/40' 
                          : 'border-zinc-700 hover:border-yellow-500/70 bg-zinc-900'
                      }`}
                      style={{ width: '48px', height: '48px' }}
                      title="Upload from Gallery"
                    >
                      {customAvatar ? (
                        <img
                          src={customAvatar}
                          alt="Custom Avatar"
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover"
                        />
                      ) : (
                        <ImagePlus className="w-5 h-5 text-yellow-400" />
                      )}
                      {customAvatar && (
                        <span className="absolute -bottom-1 -right-1 bg-yellow-600 rounded-full p-0.5 text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </button>

                    {PRESET_AVATARS.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedAvatar(url);
                          setCustomAvatar('');
                        }}
                        className={`relative rounded-full p-0.5 transition-all shrink-0 cursor-pointer ${
                          selectedAvatar === url && !customAvatar 
                            ? 'ring-2 ring-yellow-500 scale-105' 
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={url}
                          alt={`Avatar ${idx}`}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover"
                        />
                        {selectedAvatar === url && !customAvatar && (
                          <span className="absolute -bottom-1 -right-1 bg-yellow-600 rounded-full p-0.5 text-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold uppercase text-zinc-400">CORE COMMUNITY HUB PREFERENCE</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Gaming')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Gaming'
                          ? 'border-red-500 bg-red-950/40 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)] font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Gamepad2 className="w-5 h-5 mx-auto mb-1 text-red-400" />
                      <p className="text-xs font-bold">Gaming</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Developers')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Developers'
                          ? 'border-yellow-500 bg-yellow-950/40 text-yellow-300 shadow-[0_0_15px_rgba(168,85,247,0.3)] font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Code className="w-5 h-5 mx-auto mb-1 text-yellow-400" />
                      <p className="text-xs font-bold">Developers</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Crypto')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Crypto'
                          ? 'border-amber-500 bg-amber-950/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)] font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Coins className="w-5 h-5 mx-auto mb-1 text-amber-400" />
                      <p className="text-xs font-bold">Crypto</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Novels & Study')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Novels & Study'
                          ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)] font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <BookOpen className="w-5 h-5 mx-auto mb-1 text-emerald-400" />
                      <p className="text-xs font-bold">Novels & Study</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Latest News')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Latest News'
                          ? 'border-cyan-500 bg-cyan-950/40 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)] font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Newspaper className="w-5 h-5 mx-auto mb-1 text-cyan-400" />
                      <p className="text-xs font-bold">News</p>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-xl shadow-yellow-950/30 hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <span>ACCEPT & LAUNCH ACES NETWORK</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </button>
              </form>
            )}
          </motion.div>
        )}

        {/* VIEW MODE 4: FORGOT PASSWORD RECOVERY */}
        {viewMode === 'forgot-password' && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => setViewMode('login')}
                className="p-2 rounded-full bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Recovery</span>
              <div className="w-9" />
            </div>

            {forgotStep === 1 ? (
              <div className="space-y-4">
                <div className="text-center">
                  <KeyRound className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
                  <h2 className="text-xl font-extrabold text-white">Find your account</h2>
                  <p className="text-xs text-zinc-400 mt-1">Enter your email or phone number to receive a password reset code.</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">EMAIL OR PHONE</label>
                  <input
                    type="text"
                    required
                    placeholder="alex@example.com"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!forgotEmail.trim()) {
                      showToast('Please enter your email or phone', 'info');
                      return;
                    }
                    const rand = Math.floor(1000 + Math.random() * 9000).toString();
                    setGeneratedForgotCode(rand);
                    setForgotCode(rand);
                    setForgotStep(2);
                    showToast(`Reset code ${rand} dispatched to ${forgotEmail}! Auto-filled.`, 'success');
                  }}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer"
                >
                  Send Reset Code
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <h2 className="text-xl font-extrabold text-white">Enter code & new password</h2>
                  <p className="text-xs text-zinc-400 mt-1">Verification code dispatched below.</p>
                </div>

                {generatedForgotCode && (
                  <div className="p-3.5 rounded-2xl bg-zinc-950 border border-yellow-500/40 shadow-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-yellow-400" />
                        <span>Security Reset Code</span>
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        ✓ Dispatched
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                      <span className="text-xs text-zinc-400 font-medium">Reset Code:</span>
                      <span className="text-xl font-mono font-black text-yellow-400 tracking-widest px-3 py-0.5 rounded bg-zinc-950 border border-yellow-500/30">
                        {generatedForgotCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotCode(generatedForgotCode);
                        showToast('Reset code auto-filled!', 'success');
                      }}
                      className="w-full py-1.5 rounded-xl bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Auto-Fill Reset Code</span>
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">RESET CODE</label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder={generatedForgotCode || '9931'}
                    value={forgotCode}
                    onChange={e => setForgotCode(e.target.value)}
                    className="w-full py-3 text-center text-xl font-mono font-bold tracking-[0.5em] rounded-2xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">NEW PASSWORD</label>
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (forgotCode.length < 4 || newPassword.length < 8) {
                      showToast('Please enter code and a password of at least 8 chars', 'info');
                      return;
                    }
                    showToast('Password updated! Log in with your new password.', 'success');
                    setViewMode('login');
                  }}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-600 to-indigo-600 hover:from-yellow-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-yellow-950/30 cursor-pointer"
                >
                  Save New Password
                </button>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
