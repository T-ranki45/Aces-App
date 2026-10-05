import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, DirectMessage } from '../types';
import { 
  MessageSquare, Send, ShieldCheck, Image, 
  Smile, CheckCheck, Sparkles, Search, 
  ArrowLeft, MoreVertical, Phone, Video, Mic, 
  Paperclip, MessageSquarePlus, Users, X, Check, ArrowRight,
  Heart, Play, Pause, Bell, BellOff, Trash2, User as UserIcon, Info,
  Camera, Lock
} from 'lucide-react';

export const ICEBREAKER_PROMPTS = [
  {
    id: 'minimal',
    category: 'Minimal & Sleek',
    text: "Hey — quick sync on the ACES workspace whenever you have a moment.",
    hint: 'Concise intro'
  },
  {
    id: 'casual',
    category: 'Modern & Casual',
    text: "Hey! 👋 Caught your latest updates on the network — great vibes. What are you building next?",
    hint: 'Friendly check-in'
  },
  {
    id: 'engaging',
    category: 'Collab & Creative',
    text: "Hey! Saw your profile on ACES and wanted to connect. Are you open to collaborating?",
    hint: 'Collaborative invite'
  }
];

export const MessagesView: React.FC = () => {
  const { 
    dmThreads, activeDmThreadId, setActiveDmThreadId, 
    directMessages, sendDirectMessage, 
    currentUser, users, showToast, setActiveTab,
    toggleFollowUser, toggleDirectMessageReaction,
    setActiveProfileViewId, isFollowingUser
  } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isChatSearchOpen, setIsChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [isOptionsMenuOpen, setIsOptionsMenuOpen] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeThread = dmThreads.find(t => t.id === activeDmThreadId);
  const currentDms = activeThread ? (directMessages[activeThread.id] || []) : [];

  const filteredActiveDms = chatSearchQuery.trim()
    ? currentDms.filter(m => m.content.toLowerCase().includes(chatSearchQuery.toLowerCase()))
    : currentDms;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentDms]);

  // Set default active thread if none selected on desktop
  useEffect(() => {
    if (!activeDmThreadId && dmThreads.length > 0 && window.innerWidth >= 768) {
      setActiveDmThreadId(dmThreads[0].id);
    }
  }, [dmThreads, activeDmThreadId, setActiveDmThreadId]);

  // Clear active chat search state on thread change
  useEffect(() => {
    setIsChatSearchOpen(false);
    setChatSearchQuery('');
  }, [activeDmThreadId]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeThread) return;

    sendDirectMessage(activeThread.id, messageInput);
    setMessageInput('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeThread) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          sendDirectMessage(activeThread.id, '', evt.target.result as string);
          showToast('Image attachment sent', 'success');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulatedVoiceNote = () => {
    if (!activeThread) return;
    setIsRecording(true);
    showToast('🎤 Recording audio note...', 'info');

    setTimeout(() => {
      setIsRecording(false);
      sendDirectMessage(
        activeThread.id, 
        '🎵 Voice note (0:04) — [▶] ──────────────'
      );
      showToast('Voice message sent!', 'success');
    }, 2000);
  };

  // Filter existing threads by name, handle, or past messages
  const filteredThreads = dmThreads.filter(t => {
    const query = filterQuery.toLowerCase();
    const nameMatch = t.participant.name.toLowerCase().includes(query) ||
                      t.participant.handle.toLowerCase().includes(query);
    if (nameMatch) return true;

    const threadDms = directMessages[t.id] || [];
    return threadDms.some(m => m.content.toLowerCase().includes(query));
  });

  // Filter contacts for New Chat Modal
  const otherUsers = users.filter(u => u.id !== currentUser?.id);
  const filteredContacts = otherUsers.filter(u => {
    if (!contactSearchQuery.trim()) return true;
    const q = contactSearchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q);
  });

  const handleStartChatWithContact = (contact: User) => {
    const threadId = 'dm_' + contact.id;
    setActiveDmThreadId(threadId);
    setIsNewChatOpen(false);
  };

  const quickEmojis = ['❤️', '🔥', '👍', '👏', '😂', '✨', '⚡'];

  return (
    <div className={`w-full flex bg-zinc-950 overflow-hidden relative ${
      activeDmThreadId 
        ? 'fixed inset-0 z-50 md:relative md:inset-auto md:z-auto h-[100dvh] md:h-[calc(100vh-5rem)] rounded-none md:rounded-2xl md:border md:border-zinc-800/80 md:shadow-2xl' 
        : 'h-[calc(100vh-6.5rem)] md:h-[calc(100vh-5rem)] rounded-2xl border border-zinc-800/80 shadow-2xl'
    }`}>
      
      {/* 1. Left Sidebar: Inbox & Conversations (Hidden on mobile if a conversation is open) */}
      <div className={`w-full md:w-[340px] lg:w-[380px] border-r border-zinc-800/80 bg-zinc-900/70 flex flex-col shrink-0 transition-all ${
        activeDmThreadId ? 'hidden md:flex' : 'flex'
      }`}>
        
        {/* Inbox Header */}
        <div className="px-4 py-3.5 bg-zinc-900 border-b border-zinc-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
              alt={currentUser?.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-zinc-700"
            />
            <div className="leading-tight">
              <span className="text-xs font-bold text-zinc-100 block truncate max-w-[130px]">
                {currentUser?.name || 'Direct Messages'}
              </span>
              <span className="text-[10px] text-purple-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active Inbox
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-zinc-400">
            <button 
              onClick={() => setIsNewChatOpen(true)}
              className="p-2 rounded-full hover:bg-purple-950/40 text-purple-300 hover:text-purple-200 transition-colors cursor-pointer"
              title="New Conversation"
            >
              <MessageSquarePlus className="w-4.5 h-4.5" />
            </button>
            <button 
              className="p-2 rounded-full hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
              title="Community Servers"
              onClick={() => setActiveTab('servers')}
            >
              <Users className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Search Conversations Input */}
        <div className="p-3 border-b border-zinc-800/60 shrink-0 space-y-1.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
            />
            {filterQuery && (
              <button
                onClick={() => setFilterQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Chat Threads List */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-900/80 bg-zinc-950">
          {filteredThreads.length === 0 ? (
            <div className="p-6 text-center space-y-3">
              <div className="w-10 h-10 mx-auto rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-zinc-300">No conversations yet</p>
              <p className="text-[11px] text-zinc-500 leading-relaxed max-w-xs mx-auto">
                Start a conversation with fellow creators from your network or from the Explore tab.
              </p>
              <button
                onClick={() => setIsNewChatOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Start New Chat</span>
              </button>
            </div>
          ) : (
            filteredThreads.map(thread => {
              const isSelected = activeDmThreadId === thread.id;
              const user = thread.participant;
              const threadDms = directMessages[thread.id] || [];
              const lastDm = threadDms[threadDms.length - 1];

              return (
                <button
                  key={thread.id}
                  onClick={() => setActiveDmThreadId(thread.id)}
                  className={`w-full px-3.5 py-3 flex items-center gap-3 transition-colors text-left border-b border-zinc-900/60 cursor-pointer ${
                    isSelected 
                      ? 'bg-purple-950/30 text-zinc-100 border-l-2 border-l-purple-500' 
                      : 'hover:bg-zinc-900/60 text-zinc-300'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                    />
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-zinc-950 ${
                      user.status === 'online' ? 'bg-emerald-500' : 'bg-zinc-600'
                    }`} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-xs font-bold text-zinc-100 truncate">{user.name}</span>
                        {user.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono shrink-0">
                        {lastDm ? lastDm.timestamp : thread.lastMessageTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-xs text-zinc-400 truncate flex-1 pr-2">
                        {lastDm ? lastDm.content : thread.lastMessage}
                      </p>
                      {lastDm && lastDm.senderId === currentUser?.id && (
                        <CheckCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      )}
                      {thread.unreadCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-purple-600 text-white text-[9px] font-bold">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

      </div>

      {/* 2. Active Chat Conversation Pane */}
      {activeThread ? (
        <div className={`flex-1 flex flex-col bg-zinc-950 relative min-w-0 h-full transition-all ${
          activeDmThreadId ? 'flex' : 'hidden md:flex'
        }`}>
          
          {/* Top Conversation Header */}
          <div className="px-3 sm:px-4 py-2.5 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between shrink-0 relative z-20 min-h-[56px]">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button 
                onClick={() => setActiveDmThreadId(null)}
                className="p-1 -ml-1 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer flex items-center justify-center shrink-0 md:hidden"
                title="Back to inbox"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div 
                onClick={() => {
                  setActiveProfileViewId(activeThread.participant.id);
                  setActiveTab('profile');
                }}
                className="relative shrink-0 cursor-pointer group"
              >
                <img
                  src={activeThread.participant.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                  alt={activeThread.participant.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover group-hover:ring-2 group-hover:ring-purple-400 transition-all border border-zinc-700"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-zinc-900 bg-emerald-500" />
              </div>

              <div 
                onClick={() => {
                  setActiveProfileViewId(activeThread.participant.id);
                  setActiveTab('profile');
                }}
                className="min-w-0 flex-1 cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs sm:text-sm font-bold text-zinc-100 truncate leading-tight">
                    {activeThread.participant.name}
                  </h2>
                  {activeThread.participant.isVerified && (
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  )}
                </div>
                <p className="text-[10px] text-emerald-400 font-medium truncate">
                  Active now
                </p>
              </div>
            </div>

            {/* Conversation Action Buttons */}
            <div className="flex items-center gap-1 text-zinc-400 shrink-0">
              <button 
                onClick={() => showToast(`Starting voice call with ${activeThread.participant.name}...`, 'info')}
                className="p-2 rounded-full hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer"
                title="Voice Call"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button 
                onClick={() => showToast(`Connecting video call with ${activeThread.participant.name}...`, 'info')}
                className="p-2 rounded-full hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer"
                title="Video Call"
              >
                <Video className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsChatSearchOpen(!isChatSearchOpen)}
                className="p-2 rounded-full hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer"
                title="Search conversation"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search inside active chat banner */}
          {isChatSearchOpen && (
            <div className="px-3 py-2 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                <input
                  type="text"
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  placeholder="Search in conversation..."
                  className="w-full pl-8 pr-7 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
                  autoFocus
                />
                {chatSearchQuery && (
                  <button onClick={() => setChatSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button 
                onClick={() => { setIsChatSearchOpen(false); setChatSearchQuery(''); }}
                className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1"
              >
                Done
              </button>
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 relative bg-zinc-950">
            
            {/* Encryption & Security Notice */}
            <div className="flex justify-center">
              <span className="px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800/80 text-[10px] text-zinc-400 flex items-center gap-1.5 shadow-sm">
                <Lock className="w-3 h-3 text-purple-400" />
                <span>Direct messages are private & secure</span>
              </span>
            </div>

            {/* Icebreaker Prompts (if empty chat) */}
            {currentDms.length === 0 && (
              <div className="max-w-md mx-auto py-6 space-y-3">
                <div className="text-center space-y-1 text-zinc-400">
                  <p className="text-xs font-bold text-zinc-200">Start the conversation</p>
                  <p className="text-[11px]">Choose a quick opening prompt or write your own message below:</p>
                </div>

                <div className="space-y-2">
                  {ICEBREAKER_PROMPTS.map(pr => (
                    <button
                      key={pr.id}
                      onClick={() => sendDirectMessage(activeThread.id, pr.text)}
                      className="w-full p-2.5 rounded-xl bg-zinc-900/70 hover:bg-purple-950/30 border border-zinc-800 hover:border-purple-500/40 text-left transition-all group cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-purple-400 block mb-0.5">{pr.category}</span>
                      <p className="text-xs text-zinc-300 group-hover:text-zinc-100 italic">"{pr.text}"</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Rendered Messages */}
            {filteredActiveDms.map(msg => {
              const isOwn = msg.senderId === currentUser?.id;

              return (
                <div key={msg.id} className={`flex items-end gap-2 group ${isOwn ? 'flex-row-reverse' : ''}`}>
                  <div className={`max-w-[82%] sm:max-w-md ${isOwn ? 'items-end' : 'items-start'}`}>
                    
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      isOwn 
                        ? 'bg-purple-950/70 border border-purple-500/40 text-zinc-100 rounded-br-none' 
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-none'
                    }`}>
                      {msg.content && (
                        <p className="whitespace-pre-line break-words">{msg.content}</p>
                      )}

                      {msg.mediaUrl && (
                        <div className="mt-1.5 rounded-xl overflow-hidden border border-zinc-800 max-w-sm">
                          <img src={msg.mediaUrl} alt="Attached" className="w-full object-cover max-h-60" referrerPolicy="no-referrer" />
                        </div>
                      )}

                      <div className={`flex items-center gap-1.5 mt-1 text-[9px] text-zinc-400 ${isOwn ? 'justify-end' : ''}`}>
                        <span className="font-mono">{msg.timestamp}</span>
                        {isOwn && <CheckCheck className="w-3 h-3 text-cyan-400" />}
                      </div>
                    </div>

                    {/* Reactions Bar */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : ''}`}>
                        {msg.reactions.map((rx, idx) => (
                          <button
                            key={idx}
                            onClick={() => toggleDirectMessageReaction(activeThread.id, msg.id, rx.emoji)}
                            className="px-1.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] flex items-center gap-1 cursor-pointer"
                          >
                            <span>{rx.emoji}</span>
                            <span className="text-zinc-400 font-mono">{rx.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Sticky Bottom Message Composer */}
          <div className="p-2.5 sm:p-3 bg-zinc-900/95 border-t border-zinc-800 shrink-0">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-full text-zinc-400 hover:text-purple-300 hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Send Photo"
              >
                <Image className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleSimulatedVoiceNote}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  isRecording ? 'text-rose-400 bg-rose-950/40 animate-pulse' : 'text-zinc-400 hover:text-purple-300 hover:bg-zinc-800'
                }`}
                title="Voice Note"
              >
                <Mic className="w-5 h-5" />
              </button>

              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 py-2 px-3.5 rounded-full bg-zinc-950 border border-zinc-800 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500/60"
              />

              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="p-2 sm:px-4 sm:py-2 rounded-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:hover:bg-purple-600 text-white font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>

        </div>
      ) : (
        /* Empty Conversation State on Desktop */
        <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 bg-zinc-950 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-zinc-200">Select a Conversation</h3>
          <p className="text-xs text-zinc-400 max-w-sm">
            Choose an existing direct message thread from the left or start a new conversation with creators.
          </p>
          <button
            onClick={() => setIsNewChatOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>
      )}

      {/* New Conversation Modal */}
      {isNewChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl space-y-3 p-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-purple-400" />
                <span>New Conversation</span>
              </h3>
              <button 
                onClick={() => setIsNewChatOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                value={contactSearchQuery}
                onChange={(e) => setContactSearchQuery(e.target.value)}
                placeholder="Search by name or handle..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-zinc-800/60">
              {filteredContacts.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">No matching creators found.</p>
              ) : (
                filteredContacts.map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => handleStartChatWithContact(contact)}
                    className="w-full p-2.5 flex items-center gap-3 hover:bg-zinc-800/60 rounded-xl transition-all text-left cursor-pointer"
                  >
                    <img
                      src={contact.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                      alt={contact.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-zinc-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-zinc-100 truncate">{contact.name}</span>
                        {contact.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                      </div>
                      <p className="text-[10px] text-zinc-400 truncate">@{contact.handle}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
