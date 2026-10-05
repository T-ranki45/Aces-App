import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, Hash, Compass, MessageSquare, User, Plus } from 'lucide-react';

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

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    if (event.target.value.trim() && activeTab !== 'explore') setActiveTab('explore');
  };

  const openProfile = () => {
    if (currentUser) {
      // Keep navigation behavior in sync with the profile tab.
      setActiveTab('profile');
    }
    setIsProfileSwitcherOpen(true);
  };

  const screenTitle: Record<string, string> = {
    home: 'Feed', servers: 'Communities', explore: 'Explore', messages: 'Messages', profile: 'Profile'
  };

  const navItems = [
    { id: 'home', label: 'Feed', icon: Home },
    { id: 'servers', label: 'Servers', icon: Hash },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'messages', label: 'Chat', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-zinc-950/90 pt-[env(safe-area-inset-top)] backdrop-blur-2xl">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="group flex shrink-0 items-center gap-2.5 rounded-xl text-left"
          aria-label="ACES home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-purple-300/20 bg-gradient-to-br from-purple-500/20 to-indigo-500/10 text-lg text-purple-200 shadow-inner shadow-purple-950/30">♠</span>
          <span className="text-sm font-black tracking-[0.16em] text-white">ACES<span className="hidden text-purple-300 sm:inline">.</span></span>
          <span className="hidden rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-zinc-400 md:inline">Community</span>
        </button>

        <nav className="hidden items-center gap-1 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-1 md:flex" aria-label="Primary navigation">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button key={id} type="button" onClick={() => setActiveTab(id as typeof activeTab)} aria-current={active ? 'page' : undefined}
                className={`flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${active ? 'bg-purple-500/15 text-purple-200' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'}`}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            );
          })}
        </nav>

        <div className="flex min-w-0 items-center justify-end gap-2">
          <label className="hidden min-w-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-2 md:flex md:w-48 lg:w-64">
            <svg className="h-4 w-4 shrink-0 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <input value={searchQuery} onChange={handleSearchChange} placeholder="Search ACES" className="w-full min-w-0 bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-500" aria-label="Search ACES" />
          </label>
          <button type="button" onClick={() => setActiveTab('explore')} aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.03] text-zinc-300 transition-colors hover:bg-white/[0.07] md:hidden">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
          </button>
          <button type="button" onClick={() => setIsInstallModalOpen(true)} aria-label="Install app" title="Install app" className="hidden h-10 items-center gap-2 rounded-full border border-purple-300/15 bg-purple-500/10 px-3 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/20 sm:flex">
            <span aria-hidden="true">↓</span><span className="hidden lg:inline">Install</span>
          </button>
          <button type="button" onClick={() => showToast('No new notifications', 'info')} aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.03] text-zinc-300 transition-colors hover:bg-white/[0.07]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-purple-300" />
          </button>
          <button type="button" onClick={openProfile} aria-label="Open profile and account switcher" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-purple-300/30 p-0.5 transition-transform active:scale-95 sm:h-11 sm:w-11">
            <img src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'} alt="" referrerPolicy="no-referrer" className="h-full w-full rounded-full object-cover" />
          </button>
        </div>
      </div>
      <div className="px-4 pb-2 md:hidden">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-purple-300/70">ACES community</p>
        <h1 className="text-lg font-extrabold tracking-tight text-white">{screenTitle[activeTab] || 'ACES'}</h1>
      </div>
      {activeTab !== 'messages' && (
        <button type="button" onClick={() => setIsPostComposerOpen(true)} aria-label="Create a post" className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-300/30 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-xl shadow-purple-950/50 transition-transform active:scale-95 md:hidden">
          <Plus className="h-6 w-6" />
        </button>
      )}
    </header>
  );
};
