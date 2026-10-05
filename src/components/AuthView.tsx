import React, { useRef, useState } from 'react';
import { createUserWithEmailAndPassword, EmailAuthProvider, linkWithCredential, PhoneAuthProvider, RecaptchaVerifier, reload, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { doc, runTransaction } from 'firebase/firestore';
import { ArrowRight, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import type { User as AcesUser } from '../types';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80';
const DEFAULT_BANNER = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80';

export const AuthView: React.FC = () => {
  const { showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [code, setCode] = useState('');
  const [pending, setPending] = useState<'email' | 'phone' | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const verifier = useRef<RecaptchaVerifier | null>(null);

  const cleanHandle = handle.trim().toLowerCase().replace(/^@/, '');
  const friendlyError = (error: unknown) => {
    const code = (error as { code?: string })?.code;
    if (code === 'auth/email-already-in-use') return 'An account already uses that email.';
    if (code === 'auth/invalid-email') return 'Enter a valid email address.';
    if (code === 'auth/weak-password') return 'Use a password with at least 6 characters.';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'Email or password is incorrect.';
    if (code === 'auth/too-many-requests') return 'Too many attempts. Wait a while and try again.';
    if (code === 'auth/invalid-phone-number') return 'Enter a valid phone number in international format, such as +14155552671.';
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  };

  const completeProfile = async () => {
    const user = auth.currentUser;
    if (!user) throw new Error('Your authentication session expired. Please sign in again.');
    if (method === 'email' && !user.emailVerified) throw new Error('Verify your email from the message we sent, then try again.');
    if (method === 'phone' && !user.phoneNumber) throw new Error('Verify your phone number before continuing.');
    if (!/^[a-z0-9_]{3,30}$/.test(cleanHandle)) throw new Error('Username must be 3–30 characters using letters, numbers, or underscores.');

    const profile: AcesUser = {
      id: user.uid, name: name.trim(), handle: cleanHandle, avatar: DEFAULT_AVATAR, banner: DEFAULT_BANNER,
      bio: 'Welcome to my Aces Network profile! ✨', isVip: false, isVerified: false,
      title: 'Aces Creator', location: 'Global', website: '', followersCount: 0, followingCount: 0,
      status: 'online', statusMessage: 'Joined Aces Network ✨', role: 'Creator', badges: ['Creator'],
      preference: 'Gaming', preferenceEnabled: true
    };
    const usernameRef = doc(db, 'usernameReservations', cleanHandle);
    const userRef = doc(db, 'users', user.uid);
    const phoneRef = user.phoneNumber ? doc(db, 'phoneReservations', encodeURIComponent(user.phoneNumber)) : null;

    await runTransaction(db, async transaction => {
      const usernameReservation = await transaction.get(usernameRef);
      if (usernameReservation.exists() && usernameReservation.data().ownerId !== user.uid) {
        throw new Error('That username is already taken. Choose another one.');
      }
      if (phoneRef) {
        const phoneReservation = await transaction.get(phoneRef);
        if (phoneReservation.exists() && phoneReservation.data().ownerId !== user.uid) {
          throw new Error('That phone number is already linked to another account.');
        }
      }
      transaction.set(usernameRef, { ownerId: user.uid });
      if (phoneRef) transaction.set(phoneRef, { ownerId: user.uid });
      transaction.set(userRef, { ...profile, email: user.email || email.trim().toLowerCase(), phone: user.phoneNumber || null });
    });
    localStorage.removeItem('aces_network_live_signup_draft');
    showToast('Account verified and created. Welcome to Aces Network!', 'success');
  };

  const startSignup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!name.trim() || !email.trim() || !password || !cleanHandle) {
      showToast('Complete your name, username, email, and password.', 'info'); return;
    }
    if (method === 'phone' && !phone.trim()) { showToast('Enter a phone number in international format.', 'info'); return; }
    setBusy(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      if (method === 'email') {
        await sendEmailVerification(credential.user);
        setPending('email');
        showToast('Verification email sent. Check your inbox and spam folder.', 'success');
      } else {
        if (!verifier.current) verifier.current = new RecaptchaVerifier(auth, 'aces-recaptcha', { size: 'invisible' });
        const result = await signInWithPhoneNumber(auth, phone.trim(), verifier.current);
        setConfirmation(result);
        setPending('phone');
        showToast('SMS verification code sent. It will not be shown in the app.', 'success');
      }
      localStorage.setItem('aces_network_live_signup_draft', JSON.stringify({ name: name.trim(), handle: cleanHandle, email: email.trim().toLowerCase(), method }));
    } catch (error) {
      verifier.current?.clear(); verifier.current = null;
      showToast(friendlyError(error), 'info');
    } finally { setBusy(false); }
  };

  const verifySignup = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (pending === 'email') {
        if (!auth.currentUser) throw new Error('Your session expired. Sign up again to resend the verification email.');
        await reload(auth.currentUser);
        if (!auth.currentUser.emailVerified) throw new Error('Email is not verified yet. Open the verification link in your inbox, then retry.');
      } else if (pending === 'phone') {
        if (!confirmation || !code.trim()) throw new Error('Enter the SMS code we sent to your phone.');
        const result = await confirmation.confirm(code.trim());
        const current = auth.currentUser;
        if (!current) throw new Error('Your authentication session expired.');
        if (result.user.uid !== current.uid) {
          const credential = PhoneAuthProvider.credential(result.user.phoneNumber || '', code.trim());
          await linkWithCredential(current, credential);
        }
      }
      await completeProfile();
    } catch (error) {
      showToast(friendlyError(error), 'info');
    } finally { setBusy(false); }
  };

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      if (!result.user.emailVerified) {
        setPending('email');
        showToast('Please verify your email before continuing.', 'info');
      }
    } catch (error) { showToast(friendlyError(error), 'info'); }
    finally { setBusy(false); }
  };

  const resetPassword = async () => {
    if (!email.trim()) { showToast('Enter your email address first.', 'info'); return; }
    try {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      showToast('Password reset email sent. Check your inbox.', 'success');
    } catch (error) { showToast(friendlyError(error), 'info'); }
  };

  const field = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-yellow-500';
  return <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
    <section className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8 shadow-2xl">
      <div className="text-center mb-6"><h1 className="text-3xl font-black">Aces Network</h1><p className="text-sm text-zinc-400 mt-2">{pending ? 'Verify your account to continue' : mode === 'signup' ? 'Create your own secure account' : 'Log in to your account'}</p></div>
      {pending ? <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-500/10 text-yellow-400">{pending === 'email' ? <Mail /> : <ShieldCheck />}</div>
        <p className="text-sm text-zinc-300">{pending === 'email' ? `We sent a verification link to ${email}. Open it, then return here.` : `Enter the code sent by SMS to ${phone}.`}</p>
        {pending === 'phone' && <input className={field} inputMode="numeric" autoComplete="one-time-code" placeholder="SMS verification code" value={code} onChange={e => setCode(e.target.value)} />}
        <button onClick={verifySignup} disabled={busy} className="w-full rounded-xl bg-yellow-500 px-4 py-3 font-bold text-zinc-950 disabled:opacity-50">{busy ? 'Checking…' : 'I verified — continue'}</button>
        {pending === 'email' && <button onClick={async () => { try { if (auth.currentUser) await sendEmailVerification(auth.currentUser); showToast('Verification email sent again.', 'success'); } catch (e) { showToast(friendlyError(e), 'info'); } }} className="text-sm text-yellow-400">Resend verification email</button>}
      </div> : <form onSubmit={mode === 'signup' ? startSignup : login} className="space-y-3">
        {mode === 'signup' && <>
          <label className="block text-xs font-bold text-zinc-400">FULL NAME</label><div className="relative"><User className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500"/><input className={`${field} pl-10`} autoComplete="name" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required /></div>
          <label className="block text-xs font-bold text-zinc-400">UNIQUE USERNAME</label><input className={field} autoComplete="username" placeholder="username" value={handle} onChange={e => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} required minLength={3} maxLength={30} />
        </>}
        <label className="block text-xs font-bold text-zinc-400">EMAIL</label><div className="relative"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500"/><input className={`${field} pl-10`} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <label className="block text-xs font-bold text-zinc-400">PASSWORD</label><input className={field} type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        {mode === 'signup' && <>
          <div className="flex rounded-xl bg-zinc-950 p-1"><button type="button" onClick={() => setMethod('email')} className={`flex-1 rounded-lg py-2 text-sm ${method === 'email' ? 'bg-zinc-800 text-yellow-300' : 'text-zinc-400'}`}>Verify email</button><button type="button" onClick={() => setMethod('phone')} className={`flex-1 rounded-lg py-2 text-sm ${method === 'phone' ? 'bg-zinc-800 text-yellow-300' : 'text-zinc-400'}`}>Verify phone</button></div>
          {method === 'phone' && <><label className="block text-xs font-bold text-zinc-400">PHONE (INTERNATIONAL FORMAT)</label><div className="relative"><Phone className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500"/><input className={`${field} pl-10`} type="tel" autoComplete="tel" placeholder="+14155552671" value={phone} onChange={e => setPhone(e.target.value)} required /></div><div id="aces-recaptcha" /></>}
        </>}
        <button disabled={busy} className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-600 to-indigo-600 px-4 py-3.5 font-extrabold disabled:opacity-50">{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'} <ArrowRight className="h-4 w-4"/></button>
        {mode === 'login' && <button type="button" onClick={resetPassword} className="w-full text-sm text-yellow-400">Forgot password?</button>}
        <button type="button" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setPending(null); }} className="w-full pt-2 text-sm text-zinc-400">{mode === 'signup' ? 'Already have an account? Log in' : 'New here? Create an account'}</button>
      </form>}
    </section>
  </main>;
};
