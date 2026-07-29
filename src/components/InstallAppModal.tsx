import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Download, Smartphone, Monitor, ShieldCheck, 
  X, Check, Terminal, ExternalLink, Sparkles, Share, PlusSquare 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const InstallAppModal: React.FC = () => {
  const { isInstallModalOpen, setIsInstallModalOpen, showToast } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'pwa' | 'capacitor' | 'desktop'>('pwa');

  useEffect(() => {
    // Listen for PWA BeforeInstallPromptEvent
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if running as standalone PWA
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isInstallModalOpen) return null;

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast('Installing Pulse App...', 'success');
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      showToast('Follow the step-by-step instructions below for your browser/OS!', 'info');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl overflow-hidden relative"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-100 font-display">Install Pulse App</h3>
                <p className="text-xs text-zinc-400">Install directly as a PWA or package as a native app</p>
              </div>
            </div>
            <button
              onClick={() => setIsInstallModalOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex rounded-xl bg-zinc-950 p-1 border border-zinc-800 mt-4">
            <button
              onClick={() => setActiveTab('pwa')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'pwa' ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>1-Click PWA (100% Free)</span>
            </button>
            <button
              onClick={() => setActiveTab('capacitor')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'capacitor' ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Free Direct APK & Xcode</span>
            </button>
            <button
              onClick={() => setActiveTab('desktop')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'desktop' ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Mac / PC Desktop</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="mt-5 space-y-4">
            {activeTab === 'pwa' && (
              <div className="space-y-4">
                {/* Immediate PWA Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/40 to-zinc-950 border border-purple-500/30 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Instant Progressive Web App</span>
                      <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Zero Download Size
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Runs in standalone app mode with zero browser url bars or navigation clutter.
                    </p>
                  </div>

                  <button
                    onClick={handleInstallPWA}
                    className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-900/40 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{deferredPrompt ? 'Install App Now' : 'Install Instructions'}</span>
                  </button>
                </div>

                {/* Browser Installation Guides */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                      <Share className="w-4 h-4 text-purple-400" />
                      <span>iOS (iPhone / iPad Safari)</span>
                    </div>
                    <ol className="text-xs text-zinc-400 space-y-1 list-decimal list-inside pl-1">
                      <li>Tap the <span className="text-zinc-200 font-semibold">Share icon</span> in Safari toolbar</li>
                      <li>Scroll down and tap <span className="text-zinc-200 font-semibold">Add to Home Screen</span></li>
                      <li>Tap <span className="text-purple-400 font-semibold">Add</span> in top right corner</li>
                    </ol>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                      <PlusSquare className="w-4 h-4 text-purple-400" />
                      <span>Android / Chrome / Edge</span>
                    </div>
                    <ol className="text-xs text-zinc-400 space-y-1 list-decimal list-inside pl-1">
                      <li>Click the <span className="text-zinc-200 font-semibold">Install Icon</span> in URL address bar</li>
                      <li>Or tap Chrome menu <span className="text-zinc-200 font-semibold font-mono">(⋮)</span></li>
                      <li>Select <span className="text-purple-400 font-semibold">Install app / Add to Home screen</span></li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'capacitor' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white">No $25 Google Play or $99 Apple Fee Required!</span>
                    <p className="text-[11px] text-emerald-300/80">
                      You can build a free <span className="font-mono text-emerald-200 font-bold">.apk</span> file and share it directly with anyone to install on Android phones.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-purple-300 space-y-2 overflow-x-auto">
                  <p className="text-zinc-500 font-sans text-[11px] font-bold uppercase tracking-wider">Generate Free Android APK:</p>
                  <p><span className="text-zinc-500"># 1. Sync project files</span></p>
                  <p>npm run build</p>
                  <p>npx cap add android</p>
                  <p className="text-zinc-500 mt-2"># 2. Build direct installer APK (Free)</p>
                  <p>cd android && ./gradlew assembleDebug</p>
                  <p className="text-zinc-400 text-[11px] font-sans mt-1">
                    Output file: <span className="text-purple-300 font-mono">android/app/build/outputs/apk/debug/app-debug.apk</span>
                  </p>
                </div>

                <p className="text-[11px] text-zinc-400">
                  Tip: Send this <span className="text-zinc-200 font-mono">.apk</span> file to your friends via WhatsApp, Telegram, or Google Drive for 1-click installation on Android!
                </p>
              </div>
            )}

            {activeTab === 'desktop' && (
              <div className="space-y-3">
                <p className="text-xs text-zinc-300">
                  Package this web application as a standalone desktop app for <span className="text-purple-300 font-bold">macOS, Windows, or Linux</span> using <span className="font-mono text-purple-400">Tauri</span> or <span className="font-mono text-purple-400">Electron</span>:
                </p>

                <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-purple-300 space-y-2 overflow-x-auto">
                  <p className="text-zinc-500 font-sans text-[11px] font-bold uppercase tracking-wider">Option A: Tauri (Ultra Lightweight ~5MB)</p>
                  <p>npx create-tauri-app</p>
                  <p>npm run tauri build</p>

                  <p className="text-zinc-500 font-sans text-[11px] font-bold uppercase tracking-wider pt-2">Option B: Electron Forge</p>
                  <p>npx create-electron-app my-app --template=vite</p>
                  <p>npm run make</p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Full PWA Offline Support & Fast Cache</span>
            </div>
            <button
              onClick={() => setIsInstallModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
