import React, { useState, useEffect, useRef } from 'react';
import { useApp, normalizeHandle } from '../context/AppContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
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
  Calendar, 
  RefreshCw, 
  KeyRound, 
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  ImagePlus,
  Loader2,
  Send,
  LogOut
} from 'lucide-react';
import { motion } from 'motion/react';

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
  const { 
    signUpWithEmail, 
    loginWithEmail, 
    loginWithGoogle, 
    sendPasswordReset, 
    checkEmailVerification, 
    resendVerificationEmail, 
    completeProfileSetup, 
    cancelPendingAuth,
    authPendingVerification, 
    authPendingEmail, 
    isProfileSetupRequired,
    showToast 
  } = useApp();

  const isGoogleOAuthEnabled = import.meta.env.VITE_GOOGLE_OAUTH_ENABLED === 'true';
  const [viewMode, setViewMode] = useState<'welcome' | 'login' | 'signup' | 'forgot-password'>('welcome');
  const [signUpStep, setSignUpStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Sign up form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState<boolean>(false);

  const [birthYear, setBirthYear] = useState('2000');
  const [birthMonth, setBirthMonth] = useState('05');
  const [birthDay, setBirthDay] = useState('15');
  const [calculatedAge, setCalculatedAge] = useState<number | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signUpError, setSignUpError] = useState<{ code: string; message: string } | null>(null);

  const [title, setTitle] = useState('Aces Creator');
  const [bio, setBio] = useState('Building the future on Aces Network ✨');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatar, setCustomAvatar] = useState('');
  const [selectedPreference, setSelectedPreference] = useState<'Gaming' | 'Latest News' | 'Novels & Study' | 'Developers' | 'Crypto'>('Gaming');

  const authAvatarFileInputRef = useRef<HTMLInputElement>(null);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Forgot password form state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [isForgotSent, setIsForgotSent] = useState(false);

  // Profile setup (for Google OAuth or missing profile)
  const [setupName, setSetupName] = useState('');
  const [setupHandle, setSetupHandle] = useState('');
  const [setupPreference, setSetupPreference] = useState<'Gaming' | 'Latest News' | 'Novels & Study' | 'Developers' | 'Crypto'>('Gaming');
  const [setupAvatar, setSetupAvatar] = useState(PRESET_AVATARS[0]);

  // Verification resend cooldown
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Auto-generate username from name if not filled
  useEffect(() => {
    if (firstName || lastName) {
      const generated = normalizeHandle(firstName + (lastName ? '_' + lastName : ''));
      if (generated && !username) {
        setUsername(generated);
      }
    }
  }, [firstName, lastName]);

  // Check username availability in Firestore with debounce
  useEffect(() => {
    const cleanHandle = normalizeHandle(username);
    if (!supabase || !cleanHandle || cleanHandle.length < 3) {
      setIsUsernameAvailable(null);
      setIsCheckingUsername(false);
      return;
    }

    setIsCheckingUsername(true);
    const timeout = setTimeout(async () => {
      try {
        const { data, error } = await supabase.from('profiles').select('id').eq('username', cleanHandle).maybeSingle();
        if (error) throw error;
        setIsUsernameAvailable(!data);
      } catch (err) {
        console.warn('Username check notice:', err);
        setIsUsernameAvailable(null);
      } finally {
        setIsCheckingUsername(false);
      }
    }, 350);

    return () => clearTimeout(timeout);
  }, [username]);

  // Calculate age for 13+ requirement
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

  const handleSignUpNext = () => {
    if (signUpStep === 1) {
      if (!firstName.trim()) {
        showToast('Please enter your First Name', 'info');
        return;
      }
      setSignUpStep(2);
    } else if (signUpStep === 2) {
      if (calculatedAge === null || calculatedAge < 13) {
        showToast('You must be at least 13 years old to register on Aces Network', 'info');
        return;
      }
      setSignUpStep(3);
    } else if (signUpStep === 3) {
      const cleanHandle = normalizeHandle(username);
      if (!cleanHandle || cleanHandle.length < 3) {
        showToast('Please pick a username of at least 3 characters', 'info');
        return;
      }
      if (isUsernameAvailable === false) {
        showToast('That username is already taken. Please try another!', 'info');
        return;
      }
      setSignUpStep(4);
    } else if (signUpStep === 4) {
      if (!email.trim() || !email.includes('@')) {
        showToast('Please enter a valid email address', 'info');
        return;
      }
      if (password.length < 8) {
        showToast('Password must be at least 8 characters long', 'info');
        return;
      }
      setSignUpStep(5);
    }
  };

  const handleFinalSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const avatarUrl = customAvatar.trim() || selectedAvatar;
    const finalHandle = normalizeHandle(username);

    setIsSubmitting(true);
    setSignUpError(null);
    try {
      await signUpWithEmail(email.trim(), password, {
        name: fullName,
        handle: finalHandle,
        title: title.trim() || 'Aces Creator',
        bio: bio.trim() || 'Building the future on Aces Network ✨',
        avatar: avatarUrl,
        preference: selectedPreference,
        preferenceEnabled: true
      });
    } catch (err: any) {
      if (err?.code === 'auth/email-already-in-use') {
        console.warn('Sign up notice: email already registered:', email);
        setSignUpError({
          code: 'auth/email-already-in-use',
          message: 'This email is already registered. You can log in directly or reset your password.'
        });
        showToast('This email is already registered. Please log in or reset your password.', 'info');
      } else if (err?.code === 'auth/weak-password') {
        console.warn('Sign up notice: weak password');
        setSignUpError({
          code: 'auth/weak-password',
          message: 'Password is too weak. Please use at least 8 characters.'
        });
        showToast('Password is too weak. Please use at least 8 characters.', 'info');
      } else if (err?.code === 'auth/operation-not-allowed') {
        console.warn('Sign up notice: Email/password sign-up is unavailable');
        setSignUpError({
          code: 'auth/operation-not-allowed',
          message: 'Email/password sign-up is currently unavailable. Please try again later.'
        });
        showToast('Email/password sign-up is currently unavailable.', 'info');
      } else {
        console.warn('Sign up notice:', err?.message || err);
        setSignUpError({
          code: err?.code || 'error',
          message: err?.message || 'Failed to create account. Please try again.'
        });
        showToast(err?.message || 'Failed to create account. Please try again.', 'info');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPassword) {
      showToast('Please enter your email address and password', 'info');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithEmail(loginIdentifier.trim(), loginPassword);
    } catch (err: any) {
      console.warn('Login notice:', err?.message || err);
      if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password') {
        showToast('Invalid email/username or password. Please try again.', 'info');
      } else {
        showToast(err?.message || 'Login failed. Please try again.', 'info');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      showToast(err?.message || 'Google sign-in is not configured yet. Please use email and password.', 'info');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setIsSubmitting(true);
    try {
      await resendVerificationEmail();
      setResendTimer(45);
    } catch (err: any) {
      showToast(err?.message || 'Could not resend the verification email. Please try again.', 'info');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      showToast('Please enter your email address', 'info');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendPasswordReset(forgotIdentifier.trim());
      setIsForgotSent(true);
    } catch (err: any) {
      console.error('Password reset error:', err);
      showToast(err?.message || 'Could not send reset link. Please check the email entered.', 'info');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalHandle = normalizeHandle(setupHandle || setupName || 'creator');
    if (!finalHandle || finalHandle.length < 3) {
      showToast('Please choose a valid username of at least 3 characters', 'info');
      return;
    }

    setIsSubmitting(true);
    try {
      await completeProfileSetup({
        name: setupName.trim() || 'Aces Creator',
        handle: finalHandle,
        avatar: setupAvatar,
        preference: setupPreference,
        preferenceEnabled: true
      });
    } catch (err: any) {
      console.error('Profile setup error:', err);
      showToast(err?.message || 'Failed to complete profile setup.', 'info');
    } finally {
      setIsSubmitting(false);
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

  // SCREEN: Email Verification Pending
  if (authPendingVerification) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-purple-600/15 blur-[130px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl relative z-10 text-center space-y-5"
        >
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto shadow-lg shadow-purple-950/40">
            <Mail className="w-8 h-8 animate-bounce" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Verify Your Email</h2>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              We sent a verification link to <span className="text-purple-300 font-bold font-mono">{authPendingEmail}</span>.
              Please click the link in your email to activate your Aces Network account.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-950/80 border border-purple-500/20 text-left space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Real Email Verification Required</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              To protect the network from automated bots, accounts cannot be accessed until email ownership is confirmed through the confirmation link.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={async () => {
                setIsSubmitting(true);
                await checkEmailVerification();
                setIsSubmitting(false);
              }}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm tracking-wide transition-all shadow-xl shadow-purple-950/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>I've Verified My Email</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={resendTimer > 0 || isSubmitting}
              onClick={handleResendVerification}
              className="w-full py-3 px-4 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{resendTimer > 0 ? `Resend email in ${resendTimer}s` : 'Resend Verification Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => cancelPendingAuth()}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors pt-2 block mx-auto underline cursor-pointer"
            >
              Sign out / Use a different email
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // SCREEN: Profile Setup Required (New OAuth / Missing profile)
  if (isProfileSetupRequired) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-purple-600/15 blur-[130px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl relative z-10 space-y-5"
        >
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-purple-950/40">
              <Sparkles className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Complete Your Profile</h2>
            <p className="text-xs text-zinc-400 mt-1">Claim your unique handle to enter Aces Network.</p>
          </div>

          <form onSubmit={handleProfileSetupSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">DISPLAY NAME</label>
              <input
                type="text"
                required
                placeholder="Your Name"
                value={setupName}
                onChange={e => setSetupName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">UNIQUE HANDLE</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-purple-400">@</span>
                <input
                  type="text"
                  required
                  placeholder="username"
                  value={setupHandle}
                  onChange={e => setSetupHandle(normalizeHandle(e.target.value))}
                  className="w-full pl-9 pr-10 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1.5">STARTING COMMUNITY HUB</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSetupPreference('Gaming')}
                  className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                    setupPreference === 'Gaming' ? 'border-purple-500 bg-purple-950/40 text-purple-300 font-bold' : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                  }`}
                >
                  <Gamepad2 className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                  <p className="text-xs">Gaming</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSetupPreference('Developers')}
                  className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                    setupPreference === 'Developers' ? 'border-purple-500 bg-purple-950/40 text-purple-300 font-bold' : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                  }`}
                >
                  <Code className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                  <p className="text-xs">Developers</p>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm tracking-wide transition-all shadow-xl shadow-purple-950/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Launch ACES Network</span>}
            </button>

            <button
              type="button"
              onClick={() => cancelPendingAuth()}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors pt-1 block mx-auto underline cursor-pointer"
            >
              Cancel & Sign Out
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="aces-auth-root min-h-screen bg-[#09090b] text-white flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Dynamic Glow Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-purple-600/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[300px] bg-indigo-900/15 blur-[120px] rounded-full pointer-events-none" />

      {/* Split-screen authentication experience */}
      <div className="aces-auth-layout relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_0.92fr] gap-7 lg:gap-12 items-center">
        <aside className="aces-auth-hero hidden lg:flex flex-col justify-between min-h-[680px] rounded-[2rem] border border-white/10 p-10 xl:p-12 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-2xl shadow-xl">♠</div>
              <div>
                <p className="text-white font-black tracking-[0.18em] text-sm">ACES NETWORK</p>
                <p className="text-[10px] text-white/45 tracking-[0.24em] uppercase">A place to belong and build</p>
              </div>
            </div>
            <div className="mt-24 max-w-lg">
              <p className="text-[11px] uppercase tracking-[0.28em] text-violet-200/80 font-bold mb-5">Your people. Your ideas. Your space.</p>
              <h2 className="text-5xl xl:text-6xl font-black leading-[1.06] tracking-tight text-white">Make your<br/><span className="aces-auth-gradient-text">next move</span><br/>count.</h2>
              <p className="mt-6 text-sm xl:text-base leading-7 text-white/60 max-w-md">A community for creators, gamers, readers and builders to connect, share what matters and grow together.</p>
            </div>
          </div>
          <div className="relative z-10 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"><p className="text-xl font-black text-white">01</p><p className="mt-1 text-[10px] uppercase tracking-wider text-white/45">Connect</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"><p className="text-xl font-black text-white">02</p><p className="mt-1 text-[10px] uppercase tracking-wider text-white/45">Create</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"><p className="text-xl font-black text-white">03</p><p className="mt-1 text-[10px] uppercase tracking-wider text-white/45">Belong</p></div>
          </div>
          <div className="absolute -right-28 -top-24 w-96 h-96 rounded-full border border-violet-300/10" />
          <div className="absolute -right-12 -top-10 w-64 h-64 rounded-full border border-fuchsia-300/10" />
        </aside>
        <section className="aces-auth-form-shell w-full max-w-xl mx-auto">
      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-xl bg-zinc-900/80 border border-white/10 rounded-[1.75rem] p-6 sm:p-8 lg:p-9 backdrop-blur-2xl shadow-[0_30px_100px_-35px_rgba(0,0,0,0.9)] relative z-10 overflow-hidden"
      >
        {/* Top Header - Aces Network Logo Badge */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-950/40 flex items-center justify-center mb-3 hover:scale-105 transition-transform cursor-pointer" onClick={() => setViewMode('welcome')}>
            <span className="text-2xl font-black">♠️</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center justify-center gap-1.5">
            <span>ACES Network</span>
            <span className="text-purple-400 text-xs font-bold bg-purple-500/10 border border-purple-500/30 px-2 py-0.5 rounded-full font-mono">
              Live
            </span>
          </h1>

          <p className="text-xs text-zinc-400 mt-1 font-medium">
            {viewMode === 'welcome' && 'Connect, collaborate, and build with creators worldwide'}
            {viewMode === 'login' && 'Log in with your secure account credentials'}
            {viewMode === 'signup' && `Step ${signUpStep} of 5 — Create your account`}
            {viewMode === 'forgot-password' && 'Password recovery via verified email'}
          </p>

          {/* Progress Bar for Sign Up */}
          {viewMode === 'signup' && (
            <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-4 overflow-hidden flex">
              <div 
                className="h-full bg-purple-500 transition-all duration-300 ease-out"
                style={{ width: `${(signUpStep / 5) * 100}%` }}
              />
            </div>
          )}
          {viewMode === 'signup' && (
            <div className="grid grid-cols-5 gap-1.5 mt-3">
              {['Profile', 'Birthday', 'Username', 'Security', 'Personalise'].map((label, index) => (
                <div key={label} className="min-w-0 text-center">
                  <div className={`h-1 rounded-full mb-1.5 transition-colors ${signUpStep >= index + 1 ? 'bg-purple-400' : 'bg-zinc-800'}`} />
                  <span className={`block text-[9px] sm:text-[10px] truncate ${signUpStep === index + 1 ? 'text-purple-300 font-bold' : signUpStep > index + 1 ? 'text-zinc-400' : 'text-zinc-600'}`}>{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {!isSupabaseConfigured && (
          <div role="alert" className="mb-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-200">
            Account services are not configured for this build yet. Please try again after the backend settings are completed.
          </div>
        )}

        {/* VIEW MODE 1: WELCOME SCREEN */}
        {viewMode === 'welcome' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 pt-2"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode('signup');
                setSignUpStep(1);
              }}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-xl shadow-purple-950/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <span>CREATE ACCOUNT</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('login')}
              className="w-full py-4 px-6 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 text-white font-extrabold text-base tracking-wide border border-zinc-700 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              LOG IN
            </button>

            {/* Google OAuth is shown only after its provider credentials are configured. */}
            {isGoogleOAuthEnabled && (
            <div className="pt-2">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-zinc-800" />
                <span className="flex-shrink mx-3 text-xs text-zinc-500 font-bold uppercase tracking-wider">or</span>
                <div className="flex-grow border-t border-zinc-800" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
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
            )}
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
                  EMAIL ADDRESS
                </label>
                <div className="relative">
                  <User className="w-5 h-5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="name@example.com"
                    value={loginIdentifier}
                    onChange={e => setLoginIdentifier(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500 transition-colors"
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
                      setIsForgotSent(false);
                    }}
                    className="text-xs font-bold text-purple-400 hover:underline cursor-pointer"
                  >
                    Forgot Password?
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
                    className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500 transition-colors"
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
                disabled={isSubmitting}
                className="w-full mt-4 py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-purple-950/30 hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>LOG IN</span>}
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
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider font-mono">
                STEP {signUpStep} OF 5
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
                      className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">LAST NAME</label>
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-purple-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 2 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">When's your birthday?</h2>
                  <p className="text-xs text-zinc-400 mt-1">Aces Network requires members to be at least 13 years old.</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">MONTH</label>
                    <select
                      value={birthMonth}
                      onChange={e => setBirthMonth(e.target.value)}
                      className="w-full px-3 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
                    >
                      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((name, i) => {
                        const m = (i + 1).toString().padStart(2, '0');
                        return <option key={m} value={m}>{name}</option>;
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">DAY</label>
                    <select
                      value={birthDay}
                      onChange={e => setBirthDay(e.target.value)}
                      className="w-full px-3 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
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
                      className="w-full px-3 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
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
                      ? 'bg-purple-950/40 border border-purple-500/30 text-purple-300' 
                      : 'bg-red-950/40 border border-red-500/30 text-red-300'
                  }`}>
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span>
                      {calculatedAge >= 13 ? `Age verified: ${calculatedAge} years old` : 'Must be at least 13 years old'}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-purple-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 3 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">Pick a unique username</h2>
                  <p className="text-xs text-zinc-400 mt-1">This will be your immutable handle on Aces Network.</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">USERNAME HANDLE</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-purple-400">@</span>
                    <input
                      type="text"
                      required
                      placeholder="username"
                      value={username}
                      onChange={e => setUsername(normalizeHandle(e.target.value))}
                      className="w-full pl-9 pr-10 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
                    />
                    {isCheckingUsername && (
                      <Loader2 className="w-4 h-4 animate-spin text-purple-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}
                    {!isCheckingUsername && isUsernameAvailable === true && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}
                    {!isCheckingUsername && isUsernameAvailable === false && (
                      <AlertCircle className="w-5 h-5 text-red-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}
                  </div>

                  {!isCheckingUsername && isUsernameAvailable === true && (
                    <p className="text-xs text-emerald-400 font-bold mt-1.5">✓ Username is available!</p>
                  )}
                  {!isCheckingUsername && isUsernameAvailable === false && (
                    <p className="text-xs text-red-400 font-bold mt-1.5">✗ Username taken. Try adding numbers or underscore.</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSignUpNext}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-purple-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 4 && (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-xl font-extrabold text-white">Email & Password</h2>
                  <p className="text-xs text-zinc-400 mt-1">A real email verification will be sent to activate your account.</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    placeholder="alex@example.com"
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value);
                      if (signUpError) setSignUpError(null);
                    }}
                    className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">PASSWORD (MIN 8 CHARS)</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-purple-500"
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
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-purple-950/30 cursor-pointer"
                >
                  Continue
                </button>
              </div>
            )}

            {signUpStep === 5 && (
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
                    <button
                      type="button"
                      onClick={() => authAvatarFileInputRef.current?.click()}
                      className={`relative rounded-full p-1 transition-all shrink-0 cursor-pointer flex items-center justify-center border-2 border-dashed ${
                        customAvatar 
                          ? 'border-purple-500 bg-purple-950/30 ring-2 ring-purple-500/40' 
                          : 'border-zinc-700 hover:border-purple-500/70 bg-zinc-900'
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
                        <ImagePlus className="w-5 h-5 text-purple-400" />
                      )}
                      {customAvatar && (
                        <span className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-0.5 text-white">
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
                            ? 'ring-2 ring-purple-500 scale-105' 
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
                          <span className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-0.5 text-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold uppercase text-zinc-400">COMMUNITY HUB PREFERENCE</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Gaming')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Gaming'
                          ? 'border-red-500 bg-red-950/40 text-red-300 font-bold'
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
                          ? 'border-purple-500 bg-purple-950/40 text-purple-300 font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Code className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                      <p className="text-xs font-bold">Developers</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPreference('Crypto')}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedPreference === 'Crypto'
                          ? 'border-amber-500 bg-amber-950/40 text-amber-300 font-bold'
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
                          ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300 font-bold'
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
                          ? 'border-cyan-500 bg-cyan-950/40 text-cyan-300 font-bold'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Newspaper className="w-5 h-5 mx-auto mb-1 text-cyan-400" />
                      <p className="text-xs font-bold">News</p>
                    </button>
                  </div>
                </div>

                {signUpError && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-left space-y-2">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-xs font-bold text-amber-200">
                          {signUpError.code === 'auth/email-already-in-use' ? 'Email already registered' : 'Registration Notice'}
                        </p>
                        <p className="text-[11px] text-zinc-300 mt-0.5">
                          {signUpError.message}
                        </p>
                        {signUpError.code === 'auth/email-already-in-use' && (
                          <div className="flex items-center gap-3 mt-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setLoginIdentifier(email.trim());
                                setViewMode('login');
                                setSignUpError(null);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors cursor-pointer"
                            >
                              Log In Instead
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setForgotIdentifier(email.trim());
                                setViewMode('forgot-password');
                                setSignUpError(null);
                              }}
                              className="text-xs text-purple-300 hover:text-white font-semibold underline cursor-pointer"
                            >
                              Reset Password
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-xl shadow-purple-950/30 hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>SIGN UP & SEND VERIFICATION</span>}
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
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Password Recovery</span>
              <div className="w-9" />
            </div>

            {!isForgotSent ? (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <div className="text-center">
                  <KeyRound className="w-10 h-10 text-purple-400 mx-auto mb-2" />
                  <h2 className="text-xl font-extrabold text-white">Reset your password</h2>
                  <p className="text-xs text-zinc-400 mt-1">Enter the email address linked to your Aces account to receive a password reset link.</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-400 mb-1">EMAIL ADDRESS</label>
                  <input
                    type="text"
                    required
                    placeholder="alex@example.com"
                    value={forgotIdentifier}
                    onChange={e => setForgotIdentifier(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-purple-950/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Send Reset Link</span>}
                </button>
              </form>
            ) : (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h3 className="text-lg font-bold text-white">Reset Link Dispatched</h3>
                <p className="text-xs text-zinc-400">
                  Please check your inbox for instructions to securely reset your password.
                </p>
                <button
                  type="button"
                  onClick={() => setViewMode('login')}
                  className="w-full py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Return to Log In
                </button>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
        </section>
      </div>
    </div>
  );
};
