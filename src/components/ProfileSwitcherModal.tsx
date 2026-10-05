import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { auth } from '../lib/firebase';
import { ShieldCheck, Sparkles, X, UserCheck, Crown, Trash2, Check, LogOut, Mail, User as UserIcon, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ProfileSwitcherModal: React.FC = () => {
  const { 
    currentUser,
    isProfileSwitcherOpen, setIsProfileSwitcherOpen, 
    deleteUserAccount, logout, showToast, setActiveTab, setActiveProfileViewId
  } = useApp();

  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!isProfileSwitcherOpen) return null;

  const handleSignOut = async () => {
    setIsProfileSwitcherOpen(false);
    await logout();
  };

  const handleDeleteAccount = async () => {
    if (!currentUser.id) return;
    setIsProfileSwitcherOpen(false);
    await deleteUserAccount(currentUser.id);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl overflow-hidden space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100 font-display">Account & Identity</h3>
                <p className="text-xs text-zinc-400">Authenticated Firebase Session</p>
              </div>
            </div>
            <button
              onClick={() => setIsProfileSwitcherOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Authenticated Profile Card */}
          <div className="p-4 rounded-2xl bg-zinc-950/80 border border-purple-500/30 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="relative shrink-0">
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                  alt={currentUser?.name || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border-2 border-purple-400/40"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-zinc-950" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-sm text-zinc-100 truncate">
                    {currentUser?.name || 'Creator'}
                  </span>
                  {currentUser?.isVerified && (
                    <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-purple-300 font-mono truncate">@{currentUser?.handle}</p>
                <p className="text-[10px] text-zinc-500 font-mono truncate mt-0.5">UID: {auth.currentUser?.uid || currentUser?.id}</p>
              </div>
            </div>

            {auth.currentUser?.email && (
              <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/60 text-xs text-zinc-300">
                <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{auth.currentUser.email}</span>
                {auth.currentUser.emailVerified && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 ml-auto shrink-0">
                    Verified
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="space-y-2 pt-1">
            <button
              onClick={() => {
                setIsProfileSwitcherOpen(false);
                if (currentUser) {
                  setActiveProfileViewId(currentUser.id);
                  setActiveTab('profile');
                }
              }}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer border border-zinc-700/60"
            >
              <div className="flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-purple-400" />
                <span>View & Edit Profile Settings</span>
              </div>
              <span className="text-zinc-500">→</span>
            </button>

            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer border border-zinc-700/60"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4 text-amber-400" />
                <span>Sign Out of Account</span>
              </div>
              <span className="text-amber-400 text-[10px] font-bold uppercase">Log Out</span>
            </button>
          </div>

          {/* Delete Account Section */}
          <div className="pt-2 border-t border-zinc-800/80">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full py-2 px-3 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete My Account</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 space-y-2 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-red-300">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>Permanently delete account?</span>
                </div>
                <p className="text-[10px] text-zinc-400">
                  This action removes your profile, username handle, and posts from the network.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-semibold hover:bg-zinc-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
