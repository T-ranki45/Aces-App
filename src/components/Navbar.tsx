import React from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Sparkles, UserCheck, ShieldCheck, ChevronDown, Bell, Download, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    currentUser, 
    searchQuery, setSearchQuery, 
    activeTab, setActiveTab, 
    setIsPostComposerOpen, 
    setIsProfileSwitcherOpen,
    setIsInstallModalOpen,
    showToast
  } = useApp();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (e.target.value.trim().length > 0 && activeTab !== 'explore') {
      setActiveTab('explore');
    }
  };

  const getScreenTitle = () => {
    switch (activeTab) {
      case 'home': return 'Feed';
      case 'servers': return 'Servers';
      case 'explore': return 'Explore';
      case 'messages': return 'Chat';
      case 'profile': return 'Profile';
      default: return 'ACES';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl">
      <div className="w-full px-3.5 sm:px-6 h-13 sm:h-14 flex items-center justify-between gap-3">
        
        {/* Brand Logo & Mobile Screen Title */}
        <div 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2 cursor-pointer group shrink-0"
        >
          <div className="relative flex items-center justify-center w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-lg bg-zinc-900 border border-zinc-800 shadow-inner group-hover:border-purple-500/60 transition-colors">
            <span className="text-xs font-bold text-purple-400">♠️</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-black tracking-wider font-display text-zinc-100">
              ACES
            </span>
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-widest">
              NETWORK
            </span>
          </div>
        </div>

        {/* Global Search Input (Desktop) */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search creators, #tags, or topic servers..."
              className="w-full pl-10 pr-4 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800/80 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/40 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Action Controls & Active Profile Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Create Post Button (Desktop) */}
          <button
            onClick={() => setIsPostComposerOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-purple-900/30 hover:shadow-purple-700/40 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post</span>
          </button>

          {/* Search Button (Mobile quick trigger) */}
          <button
            onClick={() => setActiveTab('explore')}
            className={`md:hidden p-2 rounded-full border text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer ${
              activeTab === 'explore' ? 'bg-purple-950/40 border-purple-500/40 text-purple-300' : 'bg-zinc-900 border-zinc-800'
            }`}
            title="Search"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Install App Button */}
          <button
            onClick={() => setIsInstallModalOpen(true)}
            className="p-2 sm:p-2.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 hover:bg-purple-600 hover:text-white transition-all relative cursor-pointer"
            title="Install Mobile / Desktop App"
            aria-label="Install App"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Quick Notification Icon */}
          <button
            onClick={() => showToast('No new notifications', 'info')}
            className="p-2 sm:p-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors relative cursor-pointer"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-purple-500" />
          </button>

          {/* Active Profile Trigger Switcher */}
          <button
            onClick={() => setIsProfileSwitcherOpen(true)}
            className="flex items-center gap-2 pl-1.5 sm:pl-2 pr-2 sm:pr-3 py-1 rounded-full bg-zinc-900 border border-zinc-800/90 hover:border-purple-500/50 hover:bg-zinc-850 transition-all cursor-pointer group"
            title="Switch Profile / Account"
          >
            <div className="relative">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                alt={currentUser?.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-zinc-700 group-hover:border-purple-400 transition-colors"
              />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-zinc-950" />
            </div>

            <div className="hidden lg:flex flex-col text-left">
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-zinc-100 group-hover:text-purple-300 transition-colors">
                  {currentUser?.name || 'Creator'}
                </span>
                {currentUser?.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />}
              </div>
              <span className="text-[10px] text-zinc-400 -mt-0.5">Switch Profile</span>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-200 transition-colors hidden sm:block" />
          </button>
        </div>

      </div>
    </header>
  );
};
