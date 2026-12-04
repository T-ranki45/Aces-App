import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { RightBar } from './components/RightBar';
import { MobileNav } from './components/MobileNav';
import { HomeView } from './components/HomeView';
import { ServersView } from './components/ServersView';
import { ExploreView } from './components/ExploreView';
import { MessagesView } from './components/MessagesView';
import { ProfileView } from './components/ProfileView';
import { StoryModal } from './components/StoryModal';
import { PostComposerModal } from './components/PostComposerModal';
import { ProfileSwitcherModal } from './components/ProfileSwitcherModal';
import { InstallAppModal } from './components/InstallAppModal';
import { ToastContainer } from './components/ToastContainer';
import { AuthView } from './components/AuthView';

const MainLayout: React.FC = () => {
  const { activeTab, isAuthenticated, isAuthLoading, activeDmThreadId, currentUser } = useApp();
  const preference = currentUser?.preference || 'Gaming';
  const communityTheme = ({
    'Gaming': { key: 'gaming', accent: '#a78bfa', glow: 'rgba(124,58,237,.20)' },
    'Developers': { key: 'developers', accent: '#4ade80', glow: 'rgba(34,197,94,.17)' },
    'Crypto': { key: 'crypto', accent: '#fbbf24', glow: 'rgba(245,158,11,.17)' },
    'Novels & Study': { key: 'reading', accent: '#f0b66d', glow: 'rgba(180,112,55,.18)' },
    'Latest News': { key: 'news', accent: '#fb7185', glow: 'rgba(244,63,94,.18)' }
  } as const)[preference as 'Gaming' | 'Developers' | 'Crypto' | 'Novels & Study' | 'Latest News'] || { key: 'gaming', accent: '#a78bfa', glow: 'rgba(124,58,237,.20)' };
  const isChatActive = activeTab === 'messages' && Boolean(activeDmThreadId);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  return (
    <div data-community={communityTheme.key} style={{ '--community-accent': communityTheme.accent, '--community-glow': communityTheme.glow } as React.CSSProperties} className={`aces-community-theme min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-display antialiased ${
      isChatActive ? 'overflow-hidden h-[100dvh]' : ''
    }`}>
      {/* Sticky Navbar - Hidden on mobile during active chat to allow conversation full header prominence */}
      <div className={isChatActive ? 'hidden md:block' : ''}>
        <Navbar />
      </div>

      {/* Main Container Layout */}
      <div className={`flex-1 w-full max-w-7xl mx-auto flex gap-4 lg:gap-6 ${
        isChatActive
          ? 'p-0 md:px-4 md:pt-4 h-[100dvh] md:h-auto'
          : 'px-2.5 sm:px-4 lg:px-6 pt-2 sm:pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0'
      }`}>
        
        {/* Desktop Left Sidebar Navigation Rail */}
        <Sidebar />

        {/* Central Dynamic Main View */}
        <main className={`flex-1 min-w-0 ${isChatActive ? 'h-[100dvh] md:h-auto flex flex-col' : ''}`}>
          {activeTab === 'home' && <HomeView />}
          {activeTab === 'servers' && <ServersView />}
          {activeTab === 'explore' && <ExploreView />}
          {activeTab === 'messages' && <MessagesView />}
          {activeTab === 'profile' && <ProfileView />}
        </main>

        {/* Desktop Right Sidebar (Visible on Home & Explore) */}
        {(activeTab === 'home' || activeTab === 'explore') && <RightBar />}

      </div>

      {/* MobileNav hides the tab bar while a conversation is open but keeps the draggable create-post button available. */}
      <MobileNav />

      {/* Overlays & Modals */}
      <StoryModal />
      <PostComposerModal />
      <ProfileSwitcherModal />
      <InstallAppModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
