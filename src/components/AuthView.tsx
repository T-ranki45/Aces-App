import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, ShieldCheck, ArrowRight, UserCheck, Crown, Check, Gamepad2, Newspaper, BookOpen, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
];

export const AuthView: React.FC = () => {
  const { signUp, users, switchProfile, setIsAuthenticated } = useApp();

  const [mode, setMode] = useState<'signup' | 'select' | 'preference-select'>('signup');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [title, setTitle] = useState('Aces Creator');
  const [bio, setBio] = useState('Ready to share posts, stories, and ideas on Aces Network.');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatar, setCustomAvatar] = useState('');
  const [isVip, setIsVip] = useState(false);

  // Onboarding storage
  const [tempData, setTempData] = useState<any>(null);
  const [selectedPreference, setSelectedPreference] = useState<'Gaming' | 'Latest News' | 'Reading'>('Gaming');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const avatarUrl = customAvatar.trim() || selectedAvatar;
    const userHandle = handle.trim().toLowerCase() || name.toLowerCase().replace(/\s+/g, '_');

    setTempData({
      name: name.trim(),
      handle: userHandle,
      title: title.trim() || 'Aces Creator',
      bio: bio.trim(),
      avatar: avatarUrl,
      isVip: false,
      isVerified: false
    });
    setMode('preference-select');
  };

  const handlePreferenceLock = () => {
    if (!tempData) return;
    signUp({
      ...tempData,
      preference: selectedPreference,
      preferenceEnabled: true
    });
  };

  const handleSelectExisting = (userId: string) => {
    switchProfile(userId);
    setIsAuthenticated(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center p-4 relative overflow-hidden font-display">
      {/* Dynamic Background Glows */}
      {mode === 'preference-select' ? (
        <>
          {selectedPreference === 'Gaming' && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-red-950/20 blur-[130px] rounded-full pointer-events-none transition-all duration-700" />
          )}
          {selectedPreference === 'Latest News' && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-cyan-950/20 blur-[130px] rounded-full pointer-events-none transition-all duration-700" />
          )}
          {selectedPreference === 'Reading' && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-emerald-950/20 blur-[130px] rounded-full pointer-events-none transition-all duration-700" />
          )}
        </>
      ) : (
        <>
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-indigo-900/15 blur-[100px] rounded-full pointer-events-none" />
        </>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`w-full ${mode === 'preference-select' ? 'max-w-xl' : 'max-w-lg'} bg-zinc-900/80 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative z-10`}
      >
        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold mb-3">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Welcome to Aces Network by Aces_made_it</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {mode === 'signup' && 'Create Your Profile'}
            {mode === 'select' && 'Select Existing Account'}
            {mode === 'preference-select' && 'Select Core Preference Node'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-md mx-auto">
            {mode === 'signup' && 'Join the high-contrast spatial social platform. Share posts, code, stories, and chat.'}
            {mode === 'select' && 'Choose an active creator account to sign in immediately.'}
            {mode === 'preference-select' && 'You will automatically join the glowing server for this category.'}
          </p>
        </div>

        {/* Mode Toggle Bar (Hidden in preference onboarding) */}
        {mode !== 'preference-select' && (
          <div className="flex rounded-xl bg-zinc-950 p-1 border border-zinc-800/80 mb-6">
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'signup' 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              New Sign Up
            </button>
            <button
              type="button"
              onClick={() => setMode('select')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'select' 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Switch / Existing ({users.length})
            </button>
          </div>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Avatar Selector */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">Choose Avatar</label>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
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
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Full Name / Display Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Vance"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Username Handle (@)</label>
                <input
                  type="text"
                  placeholder="alexvance"
                  value={handle}
                  onChange={e => setHandle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-purple-500 transition-colors font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Title / Role</label>
                <input
                  type="text"
                  placeholder="e.g. Spatial Architect / Designer"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Bio</label>
                <textarea
                  rows={2}
                  placeholder="A short sentence about what you build or create..."
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs focus:outline-none focus:border-purple-500 transition-colors resize-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full mt-2 py-3 px-6 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50 cursor-pointer group"
            >
              <span>Continue to Preference Selection</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        )}

        {mode === 'select' && (
          /* Existing User Selection */
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {users.map(user => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleSelectExisting(user.id)}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 hover:border-purple-500/50 hover:bg-purple-950/20 text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-zinc-100 group-hover:text-purple-300 transition-colors truncate">
                        {user.name}
                      </span>
                      {user.isVerified && <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-zinc-400 truncate">@{user.handle} • {user.title}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-semibold group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Enter</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {mode === 'preference-select' && (
          /* PREFERENCE SELECTION STEP */
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3.5">
              
              {/* GAMING CARD */}
              <button
                type="button"
                onClick={() => setSelectedPreference('Gaming')}
                className={`relative w-full text-left p-4 rounded-2xl bg-zinc-950 border transition-all duration-300 flex items-start gap-4 cursor-pointer ${
                  selectedPreference === 'Gaming'
                    ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.25)] bg-red-950/5'
                    : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40'
                }`}
              >
                <div className={`p-3 rounded-xl transition-all shrink-0 ${
                  selectedPreference === 'Gaming'
                    ? 'bg-red-500/20 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.4)]'
                    : 'bg-zinc-900 text-zinc-500'
                }`}>
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-100 font-display">GAMING Preference</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 font-mono font-bold tracking-wider">
                      RED GLOW
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Instantly connects you to the <strong className="text-red-400">Aces Gaming Server</strong>. A specialized general chat room kept glowing red for all multiplayer creators & gamers.
                  </p>
                </div>
                {selectedPreference === 'Gaming' && (
                  <span className="absolute top-4 right-4 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white scale-110">
                    <Check className="w-2.5 h-2.5 stroke-[4]" />
                  </span>
                )}
              </button>

              {/* LATEST NEWS CARD */}
              <button
                type="button"
                onClick={() => setSelectedPreference('Latest News')}
                className={`relative w-full text-left p-4 rounded-2xl bg-zinc-950 border transition-all duration-300 flex items-start gap-4 cursor-pointer ${
                  selectedPreference === 'Latest News'
                    ? 'border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.25)] bg-cyan-950/5'
                    : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40'
                }`}
              >
                <div className={`p-3 rounded-xl transition-all shrink-0 ${
                  selectedPreference === 'Latest News'
                    ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                    : 'bg-zinc-900 text-zinc-500'
                }`}>
                  <Newspaper className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-100 font-display">LATEST NEWS Preference</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 font-mono font-bold tracking-wider">
                      CYAN GLOW
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Instantly links you to the <strong className="text-cyan-400">Aces News Hub</strong>. A high-tempo streaming room glowing in neon sky-cyan for breaking updates and technology.
                  </p>
                </div>
                {selectedPreference === 'Latest News' && (
                  <span className="absolute top-4 right-4 w-4 h-4 rounded-full bg-cyan-500 flex items-center justify-center text-white scale-110">
                    <Check className="w-2.5 h-2.5 stroke-[4]" />
                  </span>
                )}
              </button>

              {/* READING CARD */}
              <button
                type="button"
                onClick={() => setSelectedPreference('Reading')}
                className={`relative w-full text-left p-4 rounded-2xl bg-zinc-950 border transition-all duration-300 flex items-start gap-4 cursor-pointer ${
                  selectedPreference === 'Reading'
                    ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.25)] bg-emerald-950/5'
                    : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40'
                }`}
              >
                <div className={`p-3 rounded-xl transition-all shrink-0 ${
                  selectedPreference === 'Reading'
                    ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                    : 'bg-zinc-900 text-zinc-500'
                }`}>
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-100 font-display">READING Preference</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono font-bold tracking-wider">
                      GREEN GLOW
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Instantly connects you to the <strong className="text-emerald-400">Aces Reading Nook</strong>. A calm digital sanctuary glowing in jade green for literature lists and review notes.
                  </p>
                </div>
                {selectedPreference === 'Reading' && (
                  <span className="absolute top-4 right-4 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white scale-110">
                    <Check className="w-2.5 h-2.5 stroke-[4]" />
                  </span>
                )}
              </button>

            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-300 text-xs font-semibold"
              >
                Back
              </button>
              
              <button
                type="button"
                onClick={handlePreferenceLock}
                className={`flex-1 py-3 px-5 rounded-xl text-white font-bold text-xs transition-all duration-300 flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                  selectedPreference === 'Gaming'
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-red-950/50 glow-red'
                    : selectedPreference === 'Latest News'
                    ? 'bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 shadow-cyan-950/50 glow-cyan'
                    : 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 shadow-emerald-950/50 glow-green'
                }`}
              >
                <span>Lock Node Preference & Enter Aces Network</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </motion.div>
    </div>
  );
};
