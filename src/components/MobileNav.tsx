import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import { Home, Hash, Compass, MessageSquare, User, Plus } from 'lucide-react';

type FabPosition = { left: number; top: number };
type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  startLeft: number;
  startTop: number;
  left: number;
  top: number;
  moved: boolean;
};

const FAB_SIZE = 56;
const FAB_EDGE = 8;
const FAB_POSITION_KEY = 'aces_post_fab_position';

const clampFabPosition = (left: number, top: number): FabPosition => ({
  left: Math.min(Math.max(FAB_EDGE, left), Math.max(FAB_EDGE, window.innerWidth - FAB_SIZE - FAB_EDGE)),
  top: Math.min(Math.max(FAB_EDGE, top), Math.max(FAB_EDGE, window.innerHeight - FAB_SIZE - FAB_EDGE))
});

const readSavedFabPosition = (): FabPosition | null => {
  try {
    const saved = localStorage.getItem(FAB_POSITION_KEY);
    if (!saved) return null;
    const position = JSON.parse(saved) as Partial<FabPosition>;
    if (typeof position.left !== 'number' || typeof position.top !== 'number' || !Number.isFinite(position.left) || !Number.isFinite(position.top)) return null;
    return position as FabPosition;
  } catch {
    return null;
  }
};

export const MobileNav: React.FC = () => {
  const {
    activeTab, setActiveTab,
    currentUser, setActiveProfileViewId,
    dmThreads, setIsPostComposerOpen,
    activeDmThreadId
  } = useApp();
  const [fabPosition, setFabPosition] = useState<FabPosition | null>(readSavedFabPosition);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  const hideNavigation = activeTab === 'messages' && Boolean(activeDmThreadId);
  const totalUnreadDms = dmThreads.reduce((sum, thread) => sum + (thread.unreadCount || 0), 0);

  useEffect(() => {
    if (!fabPosition) return;
    const keepFabOnScreen = () => setFabPosition(position => position ? clampFabPosition(position.left, position.top) : position);
    window.addEventListener('resize', keepFabOnScreen);
    return () => window.removeEventListener('resize', keepFabOnScreen);
  }, [fabPosition]);

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Feed', icon: Home },
    { id: 'servers', label: 'Servers', icon: Hash },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'messages', label: 'Chat', icon: MessageSquare, badge: totalUnreadDms > 0 ? totalUnreadDms : undefined },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const handleTabClick = (id: ActiveTab) => {
    if (id === 'profile' && currentUser) setActiveProfileViewId(currentUser.id);
    setActiveTab(id);
  };

  const handleFabPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const start = clampFabPosition(rect.left, rect.top);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startLeft: start.left,
      startTop: start.top,
      left: start.left,
      top: start.top,
      moved: false
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleFabPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(deltaX, deltaY) < 6) return;
    drag.moved = true;
    const next = clampFabPosition(drag.startLeft + deltaX, drag.startTop + deltaY);
    drag.left = next.left;
    drag.top = next.top;
    setFabPosition(next);
  };

  const finishFabDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) {
      suppressClickRef.current = true;
      const next = { left: drag.left, top: drag.top };
      setFabPosition(next);
      try { localStorage.setItem(FAB_POSITION_KEY, JSON.stringify(next)); } catch { /* Keep the drag usable when storage is unavailable. */ }
    }
    dragRef.current = null;
  };

  const handleFabClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setIsPostComposerOpen(true);
  };

  const fabStyle: React.CSSProperties = fabPosition
    ? { left: fabPosition.left, top: fabPosition.top, right: 'auto', bottom: 'auto' }
    : activeTab === 'messages' && activeDmThreadId
      ? { right: '1rem', top: '42%' }
      : {};

  return (
    <>
      <button
        type="button"
        onClick={handleFabClick}
        onPointerDown={handleFabPointerDown}
        onPointerMove={handleFabPointerMove}
        onPointerUp={finishFabDrag}
        onPointerCancel={finishFabDrag}
        style={fabStyle}
        className={`md:hidden fixed z-50 flex h-14 w-14 touch-none select-none items-center justify-center rounded-full border border-purple-400/30 bg-gradient-to-tr from-purple-600 to-indigo-500 text-white shadow-xl shadow-purple-950/60 transition-transform active:scale-95 cursor-grab active:cursor-grabbing ${!fabPosition && !(activeTab === 'messages' && activeDmThreadId) ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4' : ''}`}
        title="Drag to move · Create New Post"
        aria-label="Create Post — drag to move"
      >
        <Plus className="h-6 w-6 stroke-[2.5]" />
      </button>

      {!hideNavigation && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800/80 bg-zinc-950/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
        >
          <div className="mx-auto grid max-w-md grid-cols-5 items-center">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition-[background-color,color,transform] duration-150 active:scale-95 cursor-pointer touch-manipulation ${isActive ? 'bg-purple-500/10 text-purple-300' : 'text-zinc-400 active:bg-zinc-800/70 hover:text-zinc-200'}`}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.badge ? `${item.label}, ${item.badge} unread` : item.label}
                >
                  <div className="relative flex h-6 items-center justify-center">
                    {item.id === 'profile' && currentUser?.avatar ? (
                      <img src={currentUser.avatar} alt="" className={`h-5 w-5 rounded-full border object-cover ${isActive ? 'border-purple-300 ring-2 ring-purple-400/30' : 'border-zinc-700'}`} />
                    ) : (
                      <Icon className={`h-5 w-5 transition-transform duration-150 ${isActive ? 'scale-105' : ''}`} />
                    )}
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-purple-600 px-1 text-center text-[9px] font-extrabold leading-4 text-white shadow-sm">{item.badge > 99 ? '99+' : item.badge}</span>
                    )}
                  </div>
                  <span className={`text-[10px] leading-none tracking-tight ${isActive ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};
