import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Sparkles, RefreshCw, X, UserCheck, UserPlus, Crown, Plus, Trash2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ProfileSwitcherModal: React.FC = () => {
  const { 
    currentUser, users, switchProfile, addUser,
    isProfileSwitcherOpen, setIsProfileSwitcherOpen, 
    resetToDefaultData, deleteUserAccount, deleteAllAccounts
  } = useApp();

  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newTitle, setNewTitle] = useState('Aces Creator');
  const [newBio, setNewBio] = useState('Welcome to my profile on Aces Network!');
  const [isVip, setIsVip] = useState(false);

  if (!isProfileSwitcherOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    addUser({
      name: newName.trim(),
      handle: newHandle.trim().toLowerCase() || newName.toLowerCase().replace(/\s+/g, '_'),
      title: newTitle.trim() || 'Creator',
      bio: newBio.trim(),
      isVip: false,
      isVerified: false
    });

    setNewName('');
    setNewHandle('');
    setIsCreating(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-100 font-display">Account Manager & Profiles</h3>
                <p className="text-xs text-zinc-400">Create custom accounts or switch identities</p>
              </div>
            </div>
            <button
              onClick={() => {
                setIsCreating(false);
                setIsProfileSwitcherOpen(false);
              }}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!isCreating ? (
            <>
              {/* Account Cards */}
              <div className="mt-4 space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {users.length === 0 ? (
                  <div className="py-8 px-4 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-950/40 space-y-2">
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500 flex items-center justify-center mx-auto">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold text-zinc-300">No accounts in database</p>
                    <p className="text-xs text-zinc-500">Every old account and bot profile has been permanently deleted.</p>
                  </div>
                ) : (
                  users.map(user => {
                    const isActive = user.id === currentUser?.id;
                    return (
                      <div
                        key={user.id}
                        className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
                          isActive 
                            ? 'bg-purple-950/30 border-purple-500/50 text-zinc-100 glow-purple' 
                            : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/40'
                        }`}
                      >
                        <div 
                          onClick={() => switchProfile(user.id)}
                          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="relative shrink-0">
                            <img
                              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                              alt={user.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                            />
                            {user.isVip && user.isVerified && (
                              <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-cyan-400 text-zinc-950 shadow">
                                <Sparkles className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-sm text-zinc-100 truncate hover:text-purple-300 transition-colors">
                                {user.name}
                              </span>
                              {user.isVip && user.isVerified && (
                                <>
                                  <span 
                                    className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-cyan-400 text-zinc-950 shadow-sm shrink-0" 
                                    title="TikTok-Style Verified Creator (1K+ Followers)"
                                  >
                                    <Check className="w-2 h-2 stroke-[3]" />
                                  </span>
                                  <span className="px-1.5 py-0.2 text-[9px] font-black rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 uppercase tracking-wider">
                                    VIP
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="text-xs text-zinc-400 truncate">@{user.handle} • {user.followersCount.toLocaleString()} followers</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          {isActive ? (
                            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold border border-purple-500/40">
                              <UserCheck className="w-3.5 h-3.5" />
                              Active
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => switchProfile(user.id)}
                              className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-zinc-100 text-xs font-medium transition-colors cursor-pointer"
                            >
                              Select
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteUserAccount(user.id);
                            }}
                            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-red-950/60 border border-zinc-800 hover:border-red-500/40 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                            title="Delete entire account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Action Bar */}
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  onClick={() => setIsCreating(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-purple-900/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Account</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      deleteAllAccounts();
                      setIsProfileSwitcherOpen(false);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-xl transition-colors border border-red-500/30 cursor-pointer"
                    title="Delete all accounts from database"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Every Entire Account</span>
                  </button>

                  <button
                    onClick={() => {
                      resetToDefaultData();
                      setIsProfileSwitcherOpen(false);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs text-zinc-400 hover:text-purple-300 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Create Account Form */
            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <h4 className="text-sm font-bold text-zinc-200 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-purple-400" />
                <span>Create Fresh Account</span>
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1 font-medium">Display Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jordan Miller"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1 font-medium">Username Handle (@)</label>
                  <input
                    type="text"
                    placeholder="jordan_m"
                    value={newHandle}
                    onChange={e => setNewHandle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1 font-medium">Title / Role</label>
                  <input
                    type="text"
                    placeholder="Product Designer / Engineer"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1 font-medium">Short Bio</label>
                  <textarea
                    rows={2}
                    placeholder="Share what you create or explore on Pulse..."
                    value={newBio}
                    onChange={e => setNewBio(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs focus:outline-none focus:border-purple-500 resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md shadow-purple-900/40"
                >
                  Save & Switch
                </button>
              </div>
            </form>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

