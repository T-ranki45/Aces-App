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
          className="md:hidden fixed bottom-20 right-4 z-30 w-13 h-13 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 text-white shadow-xl shadow-purple-950/60 border border-purple-400/30 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          title="Create New Post"
          aria-label="Create Post"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav 
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800/80 px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all relative cursor-pointer ${
                  isActive 
                    ? 'text-purple-400 font-bold' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className="relative flex items-center justify-center">
                  {item.id === 'profile' && currentUser?.avatar ? (
                    <img 
                      src={currentUser.avatar} 
                      alt="" 
                      className={`w-5 h-5 rounded-full object-cover border ${
                        isActive ? 'border-purple-400 ring-1 ring-purple-400/40' : 'border-zinc-700'
                      }`}
                    />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}

                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 px-1.5 py-0.2 text-[9px] font-extrabold rounded-full bg-purple-600 text-white leading-tight min-w-[16px] text-center shadow-sm">
                      {item.badge}
                    </span>
                  )}
                </div>

                <span className="text-[10px] tracking-tight mt-1 leading-none">
                  {item.label}
                </span>

                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-purple-400 mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
