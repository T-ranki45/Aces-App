import React from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import { Home, Hash, Compass, MessageSquare, User, Plus } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { 
    activeTab, setActiveTab, 
    currentUser, setActiveProfileViewId, 
    dmThreads, setIsPostComposerOpen 
  } = useApp();

  const totalUnreadDms = dmThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Feed', icon: Home },
    { id: 'servers', label: 'Servers', icon: Hash },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'messages', label: 'Chat', icon: MessageSquare, badge: totalUnreadDms > 0 ? totalUnreadDms : undefined },
    { id: 'profile', label: 'VIP Profile', icon: User }
  ];

  const handleTabClick = (id: ActiveTab) => {
    if (id === 'profile' && currentUser) {
      setActiveProfileViewId(currentUser.id);
    }
    setActiveTab(id);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800/90 px-3 py-2">
      <div className="flex items-center justify-around relative">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          // Insert Floating Plus button in middle if desired or side
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative ${
                isActive ? 'text-purple-400 font-bold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 px-1.5 py-0.2 text-[9px] font-extrabold rounded-full bg-purple-600 text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5">{item.label}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-purple-400 mt-0.5" />
              )}
            </button>
          );
        })}

        {/* Floating Add Post Button for Mobile */}
        <button
          onClick={() => setIsPostComposerOpen(true)}
          className="p-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/50 -mt-6 border-2 border-zinc-950 active:scale-95 transition-transform"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
