import React from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import { Home, Hash, Compass, MessageSquare, User, Sparkles, Plus, Crown, Download } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, setActiveTab, 
    currentUser, 
    setIsPostComposerOpen, 
    setIsProfileSwitcherOpen,
    setIsInstallModalOpen,
    setActiveProfileViewId,
    servers, activeServerId, setActiveServerId,
    setActiveChannelId,
    dmThreads
  } = useApp();

  const totalUnreadDms = dmThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Feed & Stories', icon: Home },
    { id: 'servers', label: 'Community Hubs', icon: Hash },
    { id: 'explore', label: 'Explore & Discover', icon: Compass },
    { id: 'messages', label: 'Direct Messages', icon: MessageSquare, badge: totalUnreadDms > 0 ? totalUnreadDms : undefined },
    { id: 'profile', label: 'VIP Profile', icon: User }
  ];

  const handleNavClick = (tabId: ActiveTab) => {
    if (tabId === 'profile' && currentUser) {
      setActiveProfileViewId(currentUser.id);
    }
    setActiveTab(tabId);
  };

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-zinc-800/80 bg-zinc-950/60 p-4 space-y-6 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
      
      {/* Primary Navigation Menu */}
      <nav className="space-y-1.5">
        <p className="px-3 text-[10px] font-bold tracking-wider text-zinc-500 uppercase mb-2">
          Navigation
        </p>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive 
                  ? 'bg-purple-950/40 text-zinc-100 border border-purple-500/40 shadow-sm shadow-purple-900/20' 
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-purple-600 text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Server Shortcuts */}
      <div className="pt-4 border-t border-zinc-800/80 space-y-2">
        <div className="flex items-center justify-between px-3">
          <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
            Topic Servers
          </p>
          <button 
            onClick={() => setActiveTab('servers')}
            className="text-[10px] font-semibold text-purple-400 hover:underline"
          >
            View All
          </button>
        </div>

        <div className="space-y-1">
          {servers
            .filter(server => {
              if (server.id === 'srv_gaming') {
                return currentUser?.preference === 'Gaming' && currentUser?.preferenceEnabled !== false;
              }
              if (server.id === 'srv_news') {
                return currentUser?.preference === 'Latest News' && currentUser?.preferenceEnabled !== false;
              }
              if (server.id === 'srv_reading') {
                return currentUser?.preference === 'Reading' && currentUser?.preferenceEnabled !== false;
              }
              return true; // Other standard servers are always shown
            })
            .map(server => {
              const isSelected = activeTab === 'servers' && activeServerId === server.id;
              
              // Custom glows based on server preference node archetype
              let selectClass = 'bg-zinc-850 text-purple-300 border border-zinc-700/80';
              if (isSelected) {
                if (server.id === 'srv_gaming') {
                  selectClass = 'bg-red-950/25 text-red-300 border border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.25)]';
                } else if (server.id === 'srv_news') {
                  selectClass = 'bg-cyan-950/25 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.25)]';
                } else if (server.id === 'srv_reading') {
                  selectClass = 'bg-emerald-950/25 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.25)]';
                }
              }

              return (
                <button
                  key={server.id}
                  onClick={() => {
                    setActiveServerId(server.id);
                    if (server.channels.length > 0) {
                      setActiveChannelId(server.channels[0].id);
                    }
                    setActiveTab('servers');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isSelected 
                      ? selectClass 
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="text-base">{server.icon}</span>
                    <span className="truncate">{server.name}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {(server.memberCount / 1000).toFixed(1)}k
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Quick Pulse Action Button */}
      <button
        onClick={() => setIsPostComposerOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-950/40 hover:shadow-purple-900/60 transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>New Aces Post</span>
      </button>

      {/* Install App Button */}
      <button
        onClick={() => setIsInstallModalOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-purple-500/30 hover:border-purple-500/60 font-bold text-xs transition-all cursor-pointer"
      >
        <Download className="w-4 h-4 text-purple-400" />
        <span>Install Desktop / Mobile App</span>
      </button>

      {/* Active VIP Profile Switcher Card */}
      <div className="mt-auto pt-4 border-t border-zinc-800/80">
        <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1">
              <Crown className="w-3 h-3" />
              Active Identity
            </span>
            <button
              onClick={() => setIsProfileSwitcherOpen(true)}
              className="text-[10px] text-zinc-400 hover:text-purple-300 underline font-medium"
            >
              Switch
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-zinc-700"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-zinc-100 truncate">{currentUser.name}</p>
              <p className="text-[10px] text-zinc-400 truncate">@{currentUser.handle}</p>
            </div>
          </div>
        </div>
      </div>

    </aside>
  );
};
