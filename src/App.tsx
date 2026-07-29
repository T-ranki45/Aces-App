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
  const { activeTab, isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-display antialiased">
      {/* Sticky Navbar */}
      <Navbar />

      {/* Main Container Layout */}
      <div className="flex-1 w-full px-4 xl:px-6 flex gap-6 pt-4">
        
        {/* Desktop Left Sidebar */}
        <Sidebar />

        {/* Central Dynamic Main View */}
        <main className="flex-1 min-w-0">
          {activeTab === 'home' && <HomeView />}
          {activeTab === 'servers' && <ServersView />}
          {activeTab === 'explore' && <ExploreView />}
          {activeTab === 'messages' && <MessagesView />}
          {activeTab === 'profile' && <ProfileView />}
        </main>

        {/* Desktop Right Sidebar (Visible on Home & Explore) */}
        {(activeTab === 'home' || activeTab === 'explore') && <RightBar />}

      </div>

      {/* Mobile Bottom Navigation */}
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
