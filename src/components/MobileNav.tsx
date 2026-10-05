import React from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import { Home, Hash, Compass, MessageSquare, User, Plus } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const {
    activeTab, setActiveTab,
    currentUser, setActiveProfileViewId,
    dmThreads, setIsPostComposerOpen,
    activeDmThreadId
  } = useApp();

  // Hide bottom navigation during active direct message conversation on mobile to give full screen to chat
  if (activeTab === 'messages' && activeDmThreadId) {
    return null;
  }

  const totalUnreadDms = dmThreads.reduce((sum, t) => sum + (t.unreadCount || 0), 0);

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Feed', icon: Home },
    { id: 'servers', label: 'Servers', icon: Hash },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'messages', label: 'Chat', icon: MessageSquare, badge: totalUnreadDms > 0 ? totalUnreadDms : undefined },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const handleTabClick = (id: ActiveTab) => {
    if (id === 'profile' && currentUser) {
      setActiveProfileViewId(currentUser.id);
    }
    setActiveTab(id);
  };

  return (
    <>
      {/* Mobile Floating Action Button (FAB) for Post Creation - elevated above navigation */}
      {activeTab !== 'messages' && (
        <button
          onClick={() => setIsPostComposerOpen(true)}
          className="md:hidden fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full border border-purple-400/30 bg-gradient-to-tr from-purple-600 to-indigo-500 text-white shadow-xl shadow-purple-950/60 transition-transform active:scale-95 cursor-pointer"
          title="Create New Post"
          aria-label="Create Post"
        >
          <Plus className="h-6 w-6 stroke-[2.5]" />
        </button>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800/80 bg-zinc-950/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition-[background-color,color,transform] duration-150 active:scale-95 cursor-pointer touch-manipulation ${
                  isActive
                    ? 'bg-purple-500/10 text-purple-300'
                    : 'text-zinc-400 active:bg-zinc-800/70 hover:text-zinc-200'
                }`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.badge ? `${item.label}, ${item.badge} unread` : item.label}
              >
                <div className="relative flex h-6 items-center justify-center">
                  {item.id === 'profile' && currentUser?.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt=""
                      className={`h-5 w-5 rounded-full border object-cover ${
                        isActive ? 'border-purple-300 ring-2 ring-purple-400/30' : 'border-zinc-700'
                      }`}
                    />
                  ) : (
                    <Icon className={`h-5 w-5 transition-transform duration-150 ${isActive ? 'scale-105' : ''}`} />
                  )}

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-purple-600 px-1 text-center text-[9px] font-extrabold leading-4 text-white shadow-sm">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>

                <span className={`text-[10px] leading-none tracking-tight ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
