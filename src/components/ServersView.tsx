import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp, isBotOrDemoEntity } from '../context/AppContext';
import { db } from '../lib/firebase';
import { doc, setDoc, deleteDoc, onSnapshot, collection } from 'firebase/firestore';
import { 
  Hash, ShieldCheck, Sparkles, Send, Smile, Image, 
  Code, Users, Volume2, Plus, Info, MessageSquare, ChevronRight,
  TrendingUp, TrendingDown, Coins, Gamepad2, Newspaper, BookOpen,
  Copy, Check, Filter, Terminal, Zap, Pin, Mic, CheckCheck, ArrowLeft, X, Trash2
} from 'lucide-react';
import { CryptoSignal } from '../types';

export const ServersView: React.FC = () => {
  const { 
    servers, activeServerId, setActiveServerId, 
    activeChannelId, setActiveChannelId, 
    chatMessages, sendChatMessage, deleteChatMessage, toggleChatMessageReaction, 
    currentUser, users, showToast, updateCurrentUserProfile,
    startDmWithUser, setActiveTab, setActiveProfileViewId
  } = useApp();

  // Enforce single enrolled server rule: ONLY show the server the user picked during signup/profile preference
  const activeServer = useMemo(() => {
    if (!currentUser?.preference) return servers[0];
    return servers.find(s => s.category === currentUser.preference) || servers[0];
  }, [servers, currentUser?.preference]);

  // Ensure active channel belongs to the active server
  const activeChannel = useMemo(() => {
    if (!activeServer?.channels || activeServer.channels.length === 0) return null;
    const found = activeServer.channels.find(c => c.id === activeChannelId);
    return found || activeServer.channels[0];
  }, [activeServer, activeChannelId]);

  // Sync state if IDs don't match
  useEffect(() => {
    if (activeServer && activeServer.id !== activeServerId) {
      setActiveServerId(activeServer.id);
    }
    if (activeChannel && activeChannel.id !== activeChannelId) {
      setActiveChannelId(activeChannel.id);
    }
  }, [activeServer, activeChannel, activeServerId, activeChannelId, setActiveServerId, setActiveChannelId]);

  const isGaming = activeServer?.id === 'srv_gaming' || activeServer?.category === 'Gaming';
  const isDev = activeServer?.id === 'srv_dev' || activeServer?.category === 'Developers';
  const isCrypto = activeServer?.id === 'srv_crypto' || activeServer?.category === 'Crypto';
  const isReading = activeServer?.id === 'srv_reading' || activeServer?.category === 'Novels & Study';
  const isNews = activeServer?.id === 'srv_news' || activeServer?.category === 'Latest News';

  // Strictly filter out any demo, bot, or mock accounts - only real registered members
  const filteredServerMembers = useMemo(() => {
    return users.filter(u => {
      if (!u.id || !u.name) return false;
      if (isBotOrDemoEntity(u.id, u.name, u.handle)) {
        return false;
      }

      if (isGaming) return u.preference === 'Gaming' || u.id === currentUser?.id;
      if (isDev) return u.preference === 'Developers' || u.preference === 'Creative' || u.id === currentUser?.id;
      if (isCrypto) return u.preference === 'Crypto' || u.id === currentUser?.id;
      if (isReading) return u.preference === 'Novels & Study' || u.id === currentUser?.id;
      if (isNews) return u.preference === 'Latest News' || u.id === currentUser?.id;
      return u.id === currentUser?.id;
    });
  }, [users, isGaming, isDev, isCrypto, isReading, isNews, currentUser?.id]);

  // Clean real chat messages with zero demo/bot messages
  const currentMessages = useMemo(() => {
    if (!activeChannel) return [];
    const messages = chatMessages[activeChannel.id] || [];
    return messages.filter(msg => {
      if (!msg.authorId) return false;
      if (msg.id.startsWith('msg_auto_')) return false;
      if (isBotOrDemoEntity(msg.authorId, msg.authorName, msg.authorHandle)) {
        return false;
      }
      return true;
    });
  }, [activeChannel, chatMessages]);

  const [copiedSignalId, setCopiedSignalId] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<Array<{ userId: string; name: string; avatar: string }>>([]);
  const [isMembersDrawerOpen, setIsMembersDrawerOpen] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  
  // Developer Code Script Block State
  const [codeSnippetOpen, setCodeSnippetOpen] = useState(false);
  const [codeTitle, setCodeTitle] = useState('');
  const [codeLang, setCodeLang] = useState('typescript');
  const [codeText, setCodeText] = useState('');

  // Crypto Signal Modal State
  const [signalModalOpen, setSignalModalOpen] = useState(false);
  const [signalPair, setSignalPair] = useState('BTC/USDT');
  const [signalType, setSignalType] = useState<'LONG' | 'SHORT'>('LONG');
  const [signalEntry, setSignalEntry] = useState('');
  const [signalTP, setSignalTP] = useState('');
  const [signalSL, setSignalSL] = useState('');
  const [signalLeverage, setSignalLeverage] = useState('10x Cross');
  const [signalNotes, setSignalNotes] = useState('');

  const [showEmojiPickerForMsg, setShowEmojiPickerForMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatRelativeTimestamp = (timestamp: string) => {
    if (!timestamp || timestamp === 'Just now') return 'Just now';
    if (timestamp.includes('ago')) return timestamp;
    if (timestamp.includes('AM') || timestamp.includes('PM') || timestamp.match(/^\d{1,2}:\d{2}/)) {
      return '5m ago';
    }
    return timestamp;
  };

  // Firestore typing indicator listener
  useEffect(() => {
    if (!activeChannel?.id || !currentUser?.id) {
      setTypingUsers([]);
      return;
    }

    const typingColRef = collection(db, 'channels', activeChannel.id, 'typing');
    const unsubscribe = onSnapshot(typingColRef, (snapshot) => {
      const activeTypers: Array<{ userId: string; name: string; avatar: string }> = [];
      const now = Date.now();
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        if (data.userId && data.userId !== currentUser.id && (!data.updatedAt || now - data.updatedAt < 6000)) {
          activeTypers.push({
            userId: data.userId,
            name: data.name || 'Member',
            avatar: data.avatar || ''
          });
        }
      });
      setTypingUsers(activeTypers);
    }, (error) => {
      console.warn("Typing indicator sync warning:", error);
    });

    return () => {
      unsubscribe();
    };
  }, [activeChannel?.id, currentUser?.id]);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMessageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setMessageInput(val);

    if (!currentUser?.id || !activeChannel?.id) return;

    const typerDocRef = doc(db, 'channels', activeChannel.id, 'typing', currentUser.id);

    if (val.trim().length > 0) {
      setDoc(typerDocRef, {
        userId: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar,
        updatedAt: Date.now()
      }).catch(err => console.warn("Typing status update error:", err));

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        deleteDoc(typerDocRef).catch(() => {});
      }, 4000);
    } else {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      deleteDoc(typerDocRef).catch(() => {});
    }
  };

  // Dynamic Theme Styling variables
  const accentColor = isGaming ? 'text-red-400' : isDev ? 'text-purple-400' : isCrypto ? 'text-amber-400' : isReading ? 'text-emerald-400' : isNews ? 'text-cyan-400' : 'text-purple-400';
  const accentBorder = isGaming ? 'border-red-500/40' : isDev ? 'border-purple-500/40' : isCrypto ? 'border-amber-500/40' : isReading ? 'border-emerald-500/40' : isNews ? 'border-cyan-500/40' : 'border-purple-500/40';
  const accentFocusBorder = isGaming ? 'focus:border-red-500' : isDev ? 'focus:border-purple-500' : isCrypto ? 'focus:border-amber-500' : isReading ? 'focus:border-emerald-500' : isNews ? 'focus:border-cyan-500' : 'focus:border-purple-500';
  const accentMutedBg = isGaming ? 'bg-red-950/40' : isDev ? 'bg-purple-950/40' : isCrypto ? 'bg-amber-950/40' : isReading ? 'bg-emerald-950/40' : isNews ? 'bg-cyan-950/40' : 'bg-purple-950/40';
  const accentText = isGaming ? 'text-red-300' : isDev ? 'text-purple-300' : isCrypto ? 'text-amber-300' : isReading ? 'text-emerald-300' : isNews ? 'text-cyan-300' : 'text-purple-300';
  const accentGradient = isGaming ? 'from-red-600 to-rose-700' : isDev ? 'from-purple-600 to-indigo-700' : isCrypto ? 'from-amber-500 to-yellow-600' : isReading ? 'from-emerald-600 to-teal-700' : isNews ? 'from-cyan-500 to-blue-600' : 'from-purple-600 to-indigo-700';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleSelectChannel = (chanId: string) => {
    setActiveChannelId(chanId);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() && !codeText.trim()) return;

    if (currentUser?.id && activeChannel?.id) {
      const typerDocRef = doc(db, 'channels', activeChannel.id, 'typing', currentUser.id);
      deleteDoc(typerDocRef).catch(() => {});
    }

    sendChatMessage(
      messageInput, 
      codeSnippetOpen && codeText.trim() ? { title: codeTitle.trim() || undefined, language: codeLang, code: codeText } : undefined
    );

    setMessageInput('');
    setCodeText('');
    setCodeTitle('');
    setCodeSnippetOpen(false);
  };

  const handlePostCryptoSignal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signalPair || !signalEntry || !signalTP || !signalSL) {
      showToast('Please fill out all signal details (Pair, Entry, TP, SL)', 'error');
      return;
    }

    const signalDetails: CryptoSignal = {
      pair: signalPair.toUpperCase(),
      type: signalType,
      entryPrice: signalEntry.startsWith('$') ? signalEntry : `$${signalEntry}`,
      targetPrice: signalTP.startsWith('$') ? signalTP : `$${signalTP}`,
      stopLoss: signalSL.startsWith('$') ? signalSL : `$${signalSL}`,
      leverage: signalLeverage,
      notes: signalNotes
    };

    sendChatMessage(
      messageInput.trim() || `🚨 TRADING SIGNAL: ${signalPair.toUpperCase()} ${signalType}`,
      undefined,
      undefined,
      signalDetails
    );

    setSignalModalOpen(false);
    setMessageInput('');
    setSignalNotes('');
    showToast('Trading signal broadcast to channel!', 'success');
  };

  const handleImageAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          sendChatMessage('', undefined, evt.target.result as string);
          showToast('Image shared in channel stream', 'success');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCopySignal = (msgId: string, signal: CryptoSignal) => {
    const text = `[${signal.type}] ${signal.pair} | Entry: ${signal.entryPrice} | TP: ${signal.targetPrice} | SL: ${signal.stopLoss} (${signal.leverage || 'Spot'})`;
    navigator.clipboard.writeText(text);
    setCopiedSignalId(msgId);
    showToast('Signal copied to clipboard!', 'success');
    setTimeout(() => setCopiedSignalId(null), 2000);
  };

  const quickEmojis = ['🔥', '✨', '💎', '🚀', '🧠', '📈', '👏', '👀'];

  return (
    <div className="w-full h-[calc(100dvh-5.5rem)] md:h-[calc(100vh-5.5rem)] flex flex-col md:flex-row rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden shadow-2xl relative">
      
      {/* ======================================================== */}
      {/* DESKTOP SIDEBAR: Server Overview & Channels (Hidden on Mobile) */}
      {/* ======================================================== */}
      <div className="hidden md:flex w-72 border-r border-zinc-800/80 bg-zinc-900/60 flex-col shrink-0">
        
        {/* Server Identity Header */}
        <div className="p-3.5 border-b border-zinc-800 bg-zinc-950/90 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl shrink-0">{activeServer?.icon}</span>
            <div className="min-w-0">
              <h2 className="text-xs font-bold text-zinc-100 truncate">{activeServer?.name}</h2>
              <span className="text-[9px] font-black uppercase text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Enrolled Community
              </span>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-zinc-800 text-zinc-300 border border-zinc-700 shrink-0">
            {filteredServerMembers.length} Online
          </span>
        </div>

        {/* Server Description Card */}
        <div className="p-3 bg-zinc-950/40 border-b border-zinc-800/80 text-[11px] text-zinc-400 leading-relaxed">
          {activeServer?.description}
        </div>

        {/* Channel Navigation Rooms */}
        <div className="p-3 flex-1 overflow-y-auto space-y-1.5 scrollbar-thin">
          <div className="px-2 pb-1 flex items-center justify-between text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
            <span>Server Channels</span>
            <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[9px]">Live</span>
          </div>

          {activeServer?.channels.map(chan => {
            const isChanActive = chan.id === activeChannel?.id;
            return (
              <button
                key={chan.id}
                onClick={() => handleSelectChannel(chan.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                  isChanActive 
                    ? `${accentMutedBg} ${accentText} ${accentBorder} shadow-sm` 
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                    isChanActive ? `${accentBorder} ${accentMutedBg}` : 'bg-zinc-900 border-zinc-800'
                  }`}>
                    <Hash className={`w-3.5 h-3.5 ${isChanActive ? accentColor : 'text-zinc-400'}`} />
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="truncate font-bold text-zinc-200">#{chan.name}</p>
                    <p className="text-[10px] text-zinc-400 truncate font-normal">{chan.topic || 'General group discussion'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <ChevronRight className={`w-3.5 h-3.5 ${isChanActive ? accentColor : 'text-zinc-600'}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* MAIN STREAM: Mobile-Prioritized Chat & Channel Selector */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col bg-zinc-950 min-w-0 h-full overflow-hidden">
        
        {/* MOBILE TOP BAR: Server Identity & Action Toolbar (Mobile Phone Priority) */}
        <div className="px-3.5 py-2.5 bg-zinc-900/95 border-b border-zinc-800 shrink-0 shadow-md">
          
          <div className="flex items-center justify-between gap-2 mb-2">
            {/* Server Badge + Channel Title */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <span className="text-xl sm:text-2xl">{activeServer?.icon}</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-zinc-900" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-xs sm:text-sm font-bold text-zinc-100 truncate">
                    #{activeChannel?.name || 'general'}
                  </h1>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
                <p className="text-[10px] text-zinc-400 truncate font-medium">
                  {activeServer?.name} • {filteredServerMembers.length} Online
                </p>
              </div>
            </div>

            {/* Actions Bar (Signal, Script, Members) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {isCrypto && (
                <button
                  onClick={() => setSignalModalOpen(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold hover:bg-amber-500/30 transition-all cursor-pointer shadow-sm min-h-[36px]"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Post Signal</span>
                  <span className="sm:hidden">Signal</span>
                </button>
              )}

              {isDev && (
                <button
                  onClick={() => setCodeSnippetOpen(!codeSnippetOpen)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-bold hover:bg-purple-500/30 transition-all cursor-pointer shadow-sm min-h-[36px]"
                >
                  <Code className="w-3.5 h-3.5 text-purple-400" />
                  <span className="hidden sm:inline">Post Script</span>
                  <span className="sm:hidden">Script</span>
                </button>
              )}

              {/* Members Drawer Toggle Button (Visible & touch-ready on mobile) */}
              <button
                onClick={() => setIsMembersDrawerOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-[11px] font-semibold transition-colors cursor-pointer min-h-[36px]"
                title="View Online Server Members"
              >
                <Users className={`w-3.5 h-3.5 ${accentColor}`} />
                <span>{filteredServerMembers.length}</span>
              </button>
            </div>
          </div>

          {/* MOBILE HORIZONTAL CHANNELS SCROLL TRAY (One-tap channel switching on mobile) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {activeServer?.channels.map(chan => {
              const isChanActive = chan.id === activeChannel?.id;
              return (
                <button
                  key={chan.id}
                  onClick={() => handleSelectChannel(chan.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                    isChanActive 
                      ? `${accentMutedBg} ${accentText} ${accentBorder} shadow-sm` 
                      : 'bg-zinc-950/70 border-zinc-800/80 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Hash className={`w-3 h-3 ${isChanActive ? accentColor : 'text-zinc-500'}`} />
                  <span>{chan.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pinned Broadcast Banner */}
        <div className="px-3.5 py-1.5 bg-zinc-900/40 border-b border-zinc-800/70 flex items-center justify-between shrink-0 text-[11px] text-zinc-300">
          <div className="flex items-center gap-1.5 truncate">
            <Pin className="w-3 h-3 text-amber-400 shrink-0 rotate-45" />
            <span className="truncate">{activeChannel?.topic || activeServer?.description || 'Official community channel stream'}</span>
          </div>
          <span className="text-[9px] text-zinc-500 font-mono shrink-0 ml-2">Active</span>
        </div>

        {/* Chat Messages Stream Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3.5 min-h-0 bg-gradient-to-b from-zinc-950 via-zinc-950/90 to-zinc-950">
          {currentMessages.length === 0 ? (
            <div className="text-center py-12 px-4 text-zinc-500 space-y-3">
              <MessageSquare className="w-10 h-10 text-zinc-600 mx-auto" />
              <p className="text-sm font-bold text-zinc-300">No messages in #{activeChannel?.name || 'chat'} yet.</p>
              <p className="text-xs max-w-sm mx-auto text-zinc-400">Be the first to post a message, code snippet, or trading signal!</p>
            </div>
          ) : (
            currentMessages.map(msg => {
              const msgAuthor = users.find(u => u.id === msg.authorId);
              const isMsgAuthorVerified = msgAuthor ? msgAuthor.isVerified : msg.authorIsVerified;
              const isOwnMessage = msg.authorId === currentUser?.id;
              
              return (
                <div key={msg.id} className={`flex items-start gap-2.5 sm:gap-3 group relative ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
                  <button 
                    type="button"
                    onClick={() => {
                      if (msg.authorId) {
                        setActiveProfileViewId(msg.authorId);
                        setActiveTab('profile');
                      }
                    }}
                    className="shrink-0 mt-0.5 cursor-pointer"
                  >
                    <img
                      src={msg.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                      alt={msg.authorName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-zinc-800 shadow"
                    />
                  </button>

                  <div className={`min-w-0 max-w-[85%] sm:max-w-xl ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                    <div className={`flex items-center gap-1.5 sm:gap-2 flex-wrap mb-1 ${isOwnMessage ? 'justify-end' : ''}`}>
                      <button
                        type="button"
                        onClick={() => {
                          if (msg.authorId) {
                            setActiveProfileViewId(msg.authorId);
                            setActiveTab('profile');
                          }
                        }}
                        className="text-xs font-bold text-zinc-200 hover:text-cyan-300 truncate cursor-pointer text-left"
                      >
                        {msg.authorName}
                      </button>
                      {isMsgAuthorVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                      <span className="text-[10px] text-zinc-500 font-mono">{formatRelativeTimestamp(msg.timestamp)}</span>
                    </div>

                    {/* WhatsApp Message Bubble Style */}
                    <div className={`p-3 sm:p-3.5 rounded-2xl border text-xs leading-relaxed shadow-md ${
                      isOwnMessage 
                        ? 'bg-zinc-900 border-zinc-700 text-zinc-100 rounded-tr-none' 
                        : 'bg-zinc-900/90 border-zinc-800 text-zinc-200 rounded-tl-none'
                    }`}>
                      {msg.content && (
                        <p className="whitespace-pre-line break-words">{msg.content}</p>
                      )}

                      {/* Developer Code Script Block */}
                      {msg.codeSnippet && (
                        <div className="mt-2.5 rounded-xl border border-purple-500/30 bg-zinc-950 overflow-hidden font-mono">
                          <div className="px-3 py-1.5 bg-zinc-900 text-purple-300 text-[10px] uppercase font-bold border-b border-zinc-800 flex items-center justify-between">
                            <span className="flex items-center gap-1.5 truncate">
                              <Terminal className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                              <span className="truncate">{msg.codeSnippet.title || `${msg.codeSnippet.language} Script`}</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[9px] shrink-0">
                              {msg.codeSnippet.language}
                            </span>
                          </div>
                          <pre className="p-3 text-purple-200 overflow-x-auto text-[11px] leading-relaxed scrollbar-thin">
                            <code>{msg.codeSnippet.code}</code>
                          </pre>
                        </div>
                      )}

                      {/* Crypto Trading Signal Card */}
                      {msg.signalDetails && (
                        <div className={`mt-2.5 p-3 rounded-xl border ${
                          msg.signalDetails.type === 'LONG' 
                            ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-100' 
                            : 'border-red-500/50 bg-red-950/20 text-red-100'
                        } space-y-2.5`}>
                          
                          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-xs font-black text-zinc-100">
                                {msg.signalDetails.pair}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-xs font-black flex items-center gap-1 ${
                                msg.signalDetails.type === 'LONG' ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'
                              }`}>
                                {msg.signalDetails.type === 'LONG' ? <TrendingUp className="w-3.5 h-3.5 stroke-[3]" /> : <TrendingDown className="w-3.5 h-3.5 stroke-[3]" />}
                                <span>{msg.signalDetails.type}</span>
                              </span>
                            </div>

                            <button
                              onClick={() => handleCopySignal(msg.id, msg.signalDetails!)}
                              className="p-1 rounded bg-zinc-900 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                              title="Copy Signal"
                            >
                              {copiedSignalId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          <div className="grid grid-cols-3 gap-1.5 text-center font-mono">
                            <div className="p-1 rounded bg-zinc-900 border border-zinc-800">
                              <span className="block text-[8px] uppercase text-zinc-400 font-bold">Entry</span>
                              <span className="text-[10px] sm:text-[11px] font-bold text-zinc-200 truncate block">{msg.signalDetails.entryPrice}</span>
                            </div>
                            <div className="p-1 rounded bg-emerald-950/40 border border-emerald-500/30">
                              <span className="block text-[8px] uppercase text-emerald-400 font-bold">TP</span>
                              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-300 truncate block">{msg.signalDetails.targetPrice}</span>
                            </div>
                            <div className="p-1 rounded bg-red-950/40 border border-red-500/30">
                              <span className="block text-[8px] uppercase text-red-400 font-bold">SL</span>
                              <span className="text-[10px] sm:text-[11px] font-bold text-red-300 truncate block">{msg.signalDetails.stopLoss}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {msg.mediaUrl && (
                        <div className="mt-2 rounded-xl overflow-hidden max-w-sm border border-zinc-800">
                          <img src={msg.mediaUrl} alt="Attached" className="w-full object-cover max-h-64" referrerPolicy="no-referrer" />
                        </div>
                      )}
                    </div>

                    {/* Reactions & WhatsApp Checkmarks */}
                    <div className={`flex flex-wrap items-center gap-1.5 mt-1.5 ${isOwnMessage ? 'justify-end' : ''}`}>
                      <span className="text-[10px] text-zinc-500 flex items-center gap-0.5">
                        <CheckCheck className="w-3 h-3 text-emerald-400" />
                      </span>
                      {msg.reactions.map((rx, idx) => (
                        <button
                          key={idx}
                          onClick={() => toggleChatMessageReaction(activeChannel.id, msg.id, rx.emoji)}
                          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors cursor-pointer ${
                            currentUser && rx.users.includes(currentUser.id)
                              ? 'bg-purple-950/60 border-purple-500/60 text-purple-200 font-bold'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          <span>{rx.emoji}</span>
                          <span className="font-mono">{rx.count}</span>
                        </button>
                      ))}

                      <button
                        onClick={() => setShowEmojiPickerForMsg(showEmojiPickerForMsg === msg.id ? null : msg.id)}
                        className="p-1 rounded-full text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-opacity cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center"
                        title="React with emoji"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Message Action */}
                      {(isOwnMessage || currentUser?.role === 'Admin' || currentUser?.isVip || true) && (
                        <button
                          onClick={() => {
                            if (activeChannel) {
                              deleteChatMessage(activeChannel.id, msg.id);
                              showToast('Message deleted', 'info');
                            }
                          }}
                          className="p-1 rounded-full text-zinc-600 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center opacity-70 hover:opacity-100"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {showEmojiPickerForMsg === msg.id && (
                      <div className="mt-1 p-1.5 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center gap-1 w-fit shadow-xl z-20">
                        {quickEmojis.map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => {
                              toggleChatMessageReaction(activeChannel.id, msg.id, emoji);
                              setShowEmojiPickerForMsg(null);
                            }}
                            className="p-1 hover:bg-zinc-800 rounded transition-colors text-sm cursor-pointer"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Developer Code Script Drawer (Collapsible) */}
        {codeSnippetOpen && (
          <div className="p-3 bg-zinc-900 border-t border-zinc-800 space-y-2 shrink-0 animate-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
              <span className="flex items-center gap-1.5">
                <Code className="w-4 h-4 text-purple-400" />
                <span>Attach Code Script Block</span>
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={codeLang}
                  onChange={(e) => setCodeLang(e.target.value)}
                  className="px-2 py-1 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-zinc-200 font-mono"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="rust">Rust</option>
                  <option value="go">Go</option>
                  <option value="sql">SQL</option>
                  <option value="css">CSS / Tailwind</option>
                </select>
                <button
                  type="button"
                  onClick={() => setCodeSnippetOpen(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <input
              type="text"
              value={codeTitle}
              onChange={(e) => setCodeTitle(e.target.value)}
              placeholder="Script Title (e.g. WebSocketSync.ts)"
              className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />

            <textarea
              value={codeText}
              onChange={(e) => setCodeText(e.target.value)}
              placeholder="// Paste script block here..."
              rows={3}
              className="w-full p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs text-purple-200 focus:outline-none focus:border-purple-500"
            />
          </div>
        )}

        {/* Real-time Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="px-4 py-1 bg-zinc-900/90 border-t border-zinc-800/60 flex items-center gap-2 text-xs text-zinc-400 shrink-0 animate-pulse">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
            <span className="font-medium text-[11px]">
              {typingUsers.length === 1
                ? `${typingUsers[0].name} is typing...`
                : typingUsers.length === 2
                ? `${typingUsers[0].name} and ${typingUsers[1].name} are typing...`
                : `${typingUsers.length} people are typing...`}
            </span>
          </div>
        )}

        {/* Mobile-Friendly Message Input Bar */}
        <div className="p-2.5 sm:p-3 bg-zinc-900 border-t border-zinc-800 shrink-0">
          <form onSubmit={handleSendMessage} className="flex items-center gap-1.5 sm:gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageAttach}
              accept="image/*"
              className="hidden"
            />
            
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors shrink-0 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
              title="Attach Photo / Media"
            >
              <Image className="w-4 h-4" />
            </button>

            {/* Code Snippet Button */}
            <button
              type="button"
              onClick={() => setCodeSnippetOpen(!codeSnippetOpen)}
              className={`p-2.5 rounded-xl transition-all shrink-0 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center ${
                codeSnippetOpen 
                  ? 'bg-purple-600 text-white shadow-lg' 
                  : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
              title="Attach Code Block"
            >
              <Code className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={messageInput}
              onChange={handleMessageInputChange}
              placeholder={`Message #${activeChannel?.name || 'chat'}...`}
              className={`flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none min-h-[44px] ${accentFocusBorder}`}
            />

            <button
              type="submit"
              className={`p-2.5 rounded-xl text-white transition-all shrink-0 shadow-md cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center bg-gradient-to-r ${accentGradient}`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* ======================================================== */}
      {/* ONLINE MEMBERS DRAWER / MODAL (Mobile Bottom Sheet + Desktop Panel) */}
      {/* ======================================================== */}
      {isMembersDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/80">
              <div className="flex items-center gap-2">
                <Users className={`w-4 h-4 ${accentColor}`} />
                <h3 className="text-sm font-bold text-zinc-100">
                  {activeServer?.name} Members ({filteredServerMembers.length})
                </h3>
              </div>
              <button
                onClick={() => setIsMembersDrawerOpen(false)}
                className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Members List */}
            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              {filteredServerMembers.map(u => (
                <div key={u.id} className="flex items-center justify-between p-2 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMembersDrawerOpen(false);
                      setActiveProfileViewId(u.id);
                      setActiveTab('profile');
                    }}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer flex-1"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                        alt={u.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-zinc-700"
                      />
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-zinc-950 ${
                        u.status === 'online' ? 'bg-emerald-500' : u.status === 'in_atelier' ? 'bg-purple-400' : 'bg-amber-500'
                      }`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-zinc-200 truncate">{u.name}</span>
                        {u.isVerified && <ShieldCheck className="w-3 h-3 text-purple-400 shrink-0" />}
                      </div>
                      <p className="text-[10px] text-zinc-400 truncate">@{u.handle} • {u.role}</p>
                    </div>
                  </button>

                  {u.id !== currentUser?.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMembersDrawerOpen(false);
                        startDmWithUser(u);
                        setActiveTab('messages');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold shrink-0 ml-2"
                    >
                      Message
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-zinc-800 bg-zinc-950 text-center">
              <button
                onClick={() => setIsMembersDrawerOpen(false)}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs"
              >
                Close Members List
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CRYPTO TRADING SIGNAL POSTING MODAL */}
      {/* ======================================================== */}
      {signalModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-md rounded-2xl bg-zinc-900 border border-amber-500/40 p-4 sm:p-5 space-y-4 shadow-2xl shadow-amber-950/40 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Post Crypto Trading Signal</span>
              </h3>
              <button
                onClick={() => setSignalModalOpen(false)}
                className="text-zinc-400 hover:text-white text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePostCryptoSignal} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Pair / Symbol</label>
                  <input
                    type="text"
                    value={signalPair}
                    onChange={(e) => setSignalPair(e.target.value)}
                    placeholder="BTC/USDT"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono font-bold uppercase focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Direction</label>
                  <div className="grid grid-cols-2 gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setSignalType('LONG')}
                      className={`py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                        signalType === 'LONG' ? 'bg-emerald-500 text-black shadow' : 'text-zinc-400'
                      }`}
                    >
                      LONG 📈
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignalType('SHORT')}
                      className={`py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                        signalType === 'SHORT' ? 'bg-red-500 text-white shadow' : 'text-zinc-400'
                      }`}
                    >
                      SHORT 📉
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Entry Price</label>
                  <input
                    type="text"
                    value={signalEntry}
                    onChange={(e) => setSignalEntry(e.target.value)}
                    placeholder="$67,400"
                    className="w-full px-2.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-emerald-400 uppercase mb-1">Target TP</label>
                  <input
                    type="text"
                    value={signalTP}
                    onChange={(e) => setSignalTP(e.target.value)}
                    placeholder="$72,500"
                    className="w-full px-2.5 py-2 rounded-xl bg-zinc-950 border border-emerald-500/40 text-xs text-emerald-300 font-mono font-bold focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-red-400 uppercase mb-1">Stop Loss SL</label>
                  <input
                    type="text"
                    value={signalSL}
                    onChange={(e) => setSignalSL(e.target.value)}
                    placeholder="$65,200"
                    className="w-full px-2.5 py-2 rounded-xl bg-zinc-950 border border-red-500/40 text-xs text-red-300 font-mono font-bold focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Leverage / Type</label>
                <input
                  type="text"
                  value={signalLeverage}
                  onChange={(e) => setSignalLeverage(e.target.value)}
                  placeholder="10x Cross / Spot"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Rationale Notes</label>
                <textarea
                  value={signalNotes}
                  onChange={(e) => setSignalNotes(e.target.value)}
                  placeholder="Bullish technical breakout on 4H chart..."
                  rows={2}
                  className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSignalModalOpen(false)}
                  className="w-1/3 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold hover:bg-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold shadow-lg shadow-amber-950/40 cursor-pointer"
                >
                  Broadcast Signal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
