import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, DirectMessage } from '../types';
import { 
  MessageSquare, Send, ShieldCheck, Image, 
  Smile, CheckCheck, Sparkles, Search, 
  ArrowLeft, MoreVertical, Phone, Video, Mic, 
  Paperclip, MessageSquarePlus, Users, X, Check, ArrowRight
} from 'lucide-react';
const chatEmptyState = '/src/assets/images/chat_empty_state_1785284079241.jpg';

export const MessagesView: React.FC = () => {
  const { 
    dmThreads, activeDmThreadId, setActiveDmThreadId, 
    directMessages, sendDirectMessage, 
    currentUser, users, showToast, setActiveTab,
    toggleFollowUser
  } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isChatSearchOpen, setIsChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeThread = dmThreads.find(t => t.id === activeDmThreadId);
  const currentDms = activeThread ? (directMessages[activeThread.id] || []) : [];

  const filteredActiveDms = chatSearchQuery.trim()
    ? currentDms.filter(m => m.content.toLowerCase().includes(chatSearchQuery.toLowerCase()))
    : currentDms;

  const highlightText = (text: string, search: string) => {
    if (!search.trim()) return text;
    const parts = text.split(new RegExp(`(${search.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'gi'));
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === search.toLowerCase() ? (
            <mark key={i} className="bg-emerald-400 text-zinc-950 px-0.5 rounded font-bold">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentDms]);

  // Set default active thread if none selected and threads are available
  useEffect(() => {
    if (!activeDmThreadId && dmThreads.length > 0) {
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
    showToast('🎤 Recording short voice note...', 'info');

    setTimeout(() => {
      setIsRecording(false);
      sendDirectMessage(
        activeThread.id, 
        '🎵 Voice note (0:04) — [▶] ──────────────'
      );
      showToast('Voice message sent!', 'success');
    }, 2500);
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

  // A friend is defined as someone whose followersCount is odd (meaning followed/accepted)
  const friends = users.filter(u => u.id !== currentUser?.id && u.followersCount % 2 === 1);

  // Filter contacts for the "New Chat" selector
  const filteredContacts = friends.filter(f => 
    f.name.toLowerCase().includes(contactSearchQuery.toLowerCase()) ||
    f.handle.toLowerCase().includes(contactSearchQuery.toLowerCase())
  );

  const handleStartChatWithContact = (contact: User) => {
    const threadId = 'dm_' + contact.id;
    setActiveDmThreadId(threadId);
    setIsNewChatOpen(false);
    showToast(`Opened chat with ${contact.name}`, 'success');
  };

  if (dmThreads.length === 0) {
    return (
      <div className="w-full h-[calc(100vh-6.5rem)] md:h-[calc(100vh-5.5rem)] flex items-center justify-center rounded-2xl border border-zinc-800/80 bg-[#0b141a] p-6 relative overflow-hidden shadow-2xl">
        {/* Glowing gradients */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-emerald-600/5 blur-[100px] pointer-events-none" />
        
        {/* Animated grid overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#00a884_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-md w-full text-center space-y-6 relative z-10">
          
          {/* Stylized Connection Illustration */}
          <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/20 to-emerald-500/20 animate-pulse" />
            <div className="absolute inset-3 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-xl">
              <MessageSquare className="w-12 h-12 text-[#00a884]" />
            </div>
            {/* Tiny stars floating around */}
            <Sparkles className="absolute top-1 right-2 w-5 h-5 text-purple-400 animate-pulse" />
            <Sparkles className="absolute bottom-3 left-0 w-4 h-4 text-emerald-400 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-black text-zinc-100 font-display tracking-wide uppercase">
              Your Inbox is Ready ♠️
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Start secure, end-to-end encrypted chats with your followers and favorite content creators on Aces Network. 
            </p>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-col gap-2.5">
            <button
              onClick={() => setActiveTab('explore')}
              className="w-full py-3 rounded-xl bg-[#00a884] hover:bg-[#008f72] text-zinc-950 text-xs font-black transition-all cursor-pointer shadow-lg hover:shadow-emerald-950/35 uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Find Friends to Chat</span>
            </button>
            
            <button
              onClick={() => setIsNewChatOpen(true)}
              className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-bold transition-all border border-zinc-800 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <MessageSquarePlus className="w-4 h-4 text-purple-400" />
              <span>Start Dynamic Session</span>
            </button>
          </div>

          {/* Suggested quick chat list */}
          <div className="pt-4 border-t border-zinc-900 space-y-3 text-left">
            <h4 className="text-[10px] font-black tracking-widest uppercase text-zinc-500 text-center">
              ⚡ Instant Chat Recommendations
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {users
                .filter(u => u.id !== currentUser?.id)
                .slice(0, 3)
                .map(creator => (
                  <button
                    key={creator.id}
                    onClick={() => {
                      toggleFollowUser(creator.id);
                      const threadId = 'dm_' + creator.id;
                      setActiveDmThreadId(threadId);
                      showToast(`Chat session connected with ${creator.name}!`, 'success');
                    }}
                    className="p-2 rounded-xl bg-[#111b21] hover:bg-[#202c33]/40 border border-zinc-850 flex flex-col items-center gap-1.5 transition-all text-center group cursor-pointer min-w-0"
                  >
                    <img
                      src={creator.avatar}
                      alt={creator.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-zinc-800 group-hover:border-[#00a884] transition-colors"
                    />
                    <span className="text-[9px] font-extrabold text-zinc-300 block truncate w-full">
                      {creator.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
            </div>
          </div>

        </div>

        {/* "New Chat" Contact Selection Modal inside empty state */}
        {isNewChatOpen && (
          <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[#111b21] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
              
              {/* Modal Header */}
              <div className="px-4 py-3 bg-[#202c33] flex items-center justify-between text-zinc-100 shrink-0">
                <div className="flex items-center gap-2">
                  <Users className="w-4.5 h-4.5 text-emerald-400" />
                  <span className="text-sm font-bold">Select Contact</span>
                </div>
                <button 
                  onClick={() => setIsNewChatOpen(false)}
                  className="p-1 rounded-full hover:bg-zinc-700/50 text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Modal Search */}
              <div className="p-3 border-b border-zinc-900 shrink-0 bg-[#111b21]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={contactSearchQuery}
                    onChange={(e) => setContactSearchQuery(e.target.value)}
                    placeholder="Search friends by name..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#202c33] border-none text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Modal Friends List */}
              <div className="flex-1 overflow-y-auto divide-y divide-zinc-900 bg-[#111b21] p-2">
                {friends.length === 0 ? (
                  <div className="p-6 text-center space-y-3">
                    <p className="text-xs text-zinc-500">You haven't added any friends on Aces yet!</p>
                    <button
                      onClick={() => {
                        setIsNewChatOpen(false);
                        setActiveTab('explore');
                      }}
                      className="w-full py-2 rounded-lg bg-yellow-400 text-zinc-950 text-xs font-bold hover:bg-yellow-300 transition-colors"
                    >
                      Explore & Add Friends
                    </button>
                  </div>
                ) : filteredContacts.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-6">No matching contacts.</p>
                ) : (
                  filteredContacts.map(contact => (
                    <button
                      key={contact.id}
                      onClick={() => handleStartChatWithContact(contact)}
                      className="w-full p-2.5 flex items-center gap-3 hover:bg-[#202c33]/60 rounded-xl transition-all text-left"
                    >
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-zinc-800 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-zinc-100 truncate">{contact.name}</span>
                          {contact.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        </div>
                        <p className="text-[10px] text-zinc-400 truncate">@{contact.handle}</p>
                        <p className="text-[9px] text-zinc-500 truncate mt-0.5">{contact.statusMessage || contact.title}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
                    </button>
                  ))
                )}
              </div>

            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-[calc(100vh-6.5rem)] md:h-[calc(100vh-5.5rem)] flex rounded-2xl border border-zinc-800/80 bg-[#0b141a] overflow-hidden shadow-2xl relative">
      
      {/* 1. Left Sidebar: Inbox & Contacts (Hidden on mobile if a chat is actively selected) */}
      <div className={`w-full md:w-[360px] border-r border-zinc-800/80 bg-[#111b21] flex flex-col shrink-0 transition-all duration-200 ${
        activeDmThreadId ? 'hidden md:flex' : 'flex'
      }`}>
        
        {/* WhatsApp Style Sidebar Header */}
        <div className="px-4 py-3 bg-[#202c33] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src={currentUser?.avatar}
              alt={currentUser?.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-zinc-700"
            />
            <div className="leading-tight">
              <span className="text-xs font-bold text-zinc-100 block truncate max-w-[120px]">
                {currentUser?.name || 'Creator'}
              </span>
              <span className="text-[9px] text-[#00a884] font-semibold animate-pulse">
                WhatsApp Sync Active
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-zinc-400">
            <button 
              onClick={() => setIsNewChatOpen(true)}
              className="p-2 rounded-full hover:bg-zinc-700/50 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
              title="New Chat / Contact List"
            >
              <MessageSquarePlus className="w-5 h-5" />
            </button>
            <button 
              className="p-2 rounded-full hover:bg-zinc-700/50 hover:text-zinc-100 transition-colors cursor-pointer"
              title="Group Servers"
              onClick={() => setActiveTab('servers')}
            >
              <Users className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sync Status Info Banner */}
        <div className="px-4 py-2.5 bg-emerald-950/40 border-b border-emerald-900/40 text-[11px] text-emerald-300/90 flex items-center justify-between gap-2">
          <span>💡 Adding friends in Explore automatically syncs them here!</span>
          <button 
            onClick={() => setActiveTab('explore')}
            className="text-xs font-bold text-emerald-400 hover:underline shrink-0"
          >
            Find Friends
          </button>
        </div>

        {/* Active Chats Search Bar */}
        <div className="p-3 border-b border-zinc-800/40 shrink-0 space-y-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search conversations or messages..."
              className="w-full pl-10 pr-10 py-2 rounded-lg bg-[#202c33] border-none text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            {filterQuery && (
              <button
                onClick={() => setFilterQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-0.5 cursor-pointer"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {filterQuery && (
            <div className="flex items-center justify-between px-1 text-[10px] text-zinc-400 font-semibold animate-in fade-in duration-200">
              <span>Filter matches:</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {filteredThreads.length} chats found
              </span>
            </div>
          )}
        </div>

        {/* Dynamic Chat Threads List */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-900 bg-[#111b21]">
          {filteredThreads.length === 0 ? (
            <div className="p-4 space-y-4">
              <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/60 text-center space-y-2">
                <p className="text-xs font-bold text-zinc-300">No active chats yet</p>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Add friends or follow creators on Aces to sync them here as secure direct message contacts.
                </p>
              </div>

              {/* Recommended Creators to Add Directly */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-1.5 px-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#00a884]" />
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Recommended Friends
                  </h4>
                </div>

                <div className="space-y-1.5">
                  {users
                    .filter(u => u.id !== currentUser?.id && u.followersCount % 2 === 0)
                    .slice(0, 3)
                    .map(creator => (
                      <div 
                        key={creator.id}
                        className="p-2.5 rounded-xl bg-[#202c33]/20 hover:bg-[#202c33]/40 border border-zinc-850 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={creator.avatar}
                            alt={creator.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover border border-zinc-800"
                          />
                          <div className="min-w-0 leading-tight">
                            <span className="text-xs font-semibold text-zinc-200 block truncate">{creator.name}</span>
                            <span className="text-[9px] text-[#00a884] block truncate">@{creator.handle}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            toggleFollowUser(creator.id);
                            const threadId = 'dm_' + creator.id;
                            setActiveDmThreadId(threadId);
                            showToast(`You are now friends with ${creator.name}!`, 'success');
                          }}
                          className="px-2 py-1 rounded bg-[#00a884]/15 hover:bg-[#00a884]/25 text-[#00a884] border border-[#00a884]/20 text-[9px] font-bold transition-all cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            filteredThreads.map(thread => {
              const isSelected = activeDmThreadId === thread.id;
              const user = thread.participant;
              const threadDms = directMessages[thread.id] || [];
              const lastDm = threadDms[threadDms.length - 1];

              // Check if search query matched a message in the thread
              const matchedMsg = filterQuery 
                ? threadDms.find(m => m.content.toLowerCase().includes(filterQuery.toLowerCase()))
                : null;
              
              const showMatchSnippet = matchedMsg && filterQuery && 
                !user.name.toLowerCase().includes(filterQuery.toLowerCase()) &&
                !user.handle.toLowerCase().includes(filterQuery.toLowerCase());

              return (
                <button
                  key={thread.id}
                  onClick={() => setActiveDmThreadId(thread.id)}
                  className={`w-full px-4 py-3.5 flex items-center gap-3 transition-colors text-left border-b border-zinc-900 cursor-pointer ${
                    isSelected 
                      ? 'bg-[#2a3942] text-zinc-100' 
                      : 'hover:bg-[#202c33]/40 text-zinc-300'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-zinc-750"
                    />
                    <span className={`absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2 border-[#111b21] ${
                      user.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-xs font-bold text-zinc-100 truncate">{user.name}</span>
                        {user.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </div>
                      <span className="text-[10px] text-zinc-500 font-medium shrink-0">
                        {lastDm ? lastDm.timestamp : thread.lastMessageTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-0.5">
                      {showMatchSnippet ? (
                        <p className="text-xs text-emerald-400 truncate flex-1 pr-2 flex items-center gap-1">
                          <span className="text-[8px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-1 py-0.5 rounded font-black tracking-wide shrink-0">MATCH</span>
                          <span className="truncate italic">"{matchedMsg?.content}"</span>
                        </p>
                      ) : (
                        <p className="text-xs text-zinc-400 truncate flex-1 pr-2">
                          {lastDm ? lastDm.content : thread.lastMessage}
                        </p>
                      )}
                      {lastDm && lastDm.senderId === currentUser?.id && !showMatchSnippet && (
                        <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] shrink-0" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

      </div>

      {/* 2. Active Chat View Pane */}
      {activeThread ? (
        <div className={`flex-1 flex flex-col bg-[#0b141a] relative min-w-0 h-full transition-all duration-200 ${
          activeDmThreadId ? 'flex' : 'hidden md:flex'
        }`}>
          
          {/* Header Panel */}
          <div className="px-4 py-2.5 bg-[#202c33] flex items-center justify-between shrink-0 border-b border-zinc-900">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Back button on mobile */}
              <button 
                onClick={() => setActiveDmThreadId(null)}
                className="p-1 rounded-full hover:bg-zinc-700/50 text-zinc-400 hover:text-zinc-100 transition-colors md:hidden cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="relative shrink-0">
                <img
                  src={activeThread.participant.avatar}
                  alt={activeThread.participant.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                />
                <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#202c33] ${
                  activeThread.participant.status === 'online' ? 'bg-emerald-500' : 'bg-zinc-500'
                }`} />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-zinc-100 truncate">
                    {activeThread.participant.name}
                  </h3>
                  {activeThread.participant.isVerified && <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />}
                </div>
                <p className="text-[10px] text-zinc-400 truncate max-w-[180px] sm:max-w-xs">
                  {activeThread.participant.status === 'online' 
                    ? 'online' 
                    : activeThread.participant.statusMessage || `active on Aces`
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-zinc-400 shrink-0">
              <button 
                className={`p-2 rounded-full hover:bg-zinc-700/50 transition-colors cursor-pointer ${
                  isChatSearchOpen ? 'bg-[#00a884]/10 text-[#00a884]' : 'hover:text-zinc-100'
                }`}
                title="Search Messages"
                onClick={() => {
                  setIsChatSearchOpen(!isChatSearchOpen);
                  if (isChatSearchOpen) {
                    setChatSearchQuery('');
                  }
                }}
              >
                <Search className="w-4.5 h-4.5" />
              </button>
              <button 
                className="p-2 rounded-full hover:bg-zinc-700/50 hover:text-zinc-100 transition-colors cursor-pointer hidden sm:block"
                onClick={() => showToast('Connecting secure voice call stub...', 'info')}
              >
                <Phone className="w-4.5 h-4.5" />
              </button>
              <button 
                className="p-2 rounded-full hover:bg-zinc-700/50 hover:text-zinc-100 transition-colors cursor-pointer hidden sm:block"
                onClick={() => showToast('Connecting video call preview...', 'info')}
              >
                <Video className="w-4.5 h-4.5" />
              </button>
              <button 
                className="p-2 rounded-full hover:bg-zinc-700/50 hover:text-zinc-100 transition-colors cursor-pointer"
                onClick={() => showToast('Privacy settings are encrypted', 'info')}
              >
                <MoreVertical className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Sliding Message Search Bar inside Active Thread */}
          {isChatSearchOpen && (
            <div className="px-4 py-2.5 bg-[#111b21] border-b border-zinc-900 flex items-center justify-between gap-3 shrink-0 animate-in fade-in slide-in-from-top-1.5 duration-150">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                <input
                  type="text"
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  placeholder="Search inside this conversation..."
                  className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-[#202c33] border-none text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#00a884]"
                  autoFocus
                />
                {chatSearchQuery && (
                  <button
                    onClick={() => setChatSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {chatSearchQuery && (
                  <span className="text-[10px] text-zinc-400 font-bold bg-[#202c33] px-2 py-0.5 rounded border border-zinc-800">
                    {filteredActiveDms.length} found
                  </span>
                )}
                <button
                  onClick={() => {
                    setIsChatSearchOpen(false);
                    setChatSearchQuery('');
                  }}
                  className="px-2 py-1 text-[10px] text-zinc-400 hover:text-zinc-100 font-bold hover:bg-[#202c33] rounded transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* WhatsApp Custom Textured Chat Wallpaper Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 relative bg-[#0b141a]">
            {/* Custom SVG Geometric Doodle Chat Wallpaper overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#00a884_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute inset-0 opacity-[0.01] pointer-events-none bg-[linear-gradient(45deg,#00a884_12%,transparent_12%,transparent_88%,#00a884_88%),linear-gradient(135deg,#00a884_12%,transparent_12%,transparent_88%,#00a884_88%)] [background-size:24px_24px]" />

            {/* Privacy encrypted tag */}
            <div className="flex justify-center mb-4 relative z-10">
              <span className="px-3 py-1 rounded bg-[#182229] border border-zinc-800 text-[10px] text-amber-300 max-w-xs text-center rounded-lg shadow-sm">
                🔒 Messages and calls are end-to-end encrypted on Aces.
              </span>
            </div>

            {currentDms.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 pb-12 relative z-10">
                <div className="w-12 h-12 rounded-full bg-emerald-950/40 text-emerald-400 flex items-center justify-center border border-emerald-900/30">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-300">Say Hello to {activeThread.participant.name}!</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Start the conversation with an aesthetic greeting.</p>
                </div>
              </div>
            ) : chatSearchQuery.trim() && filteredActiveDms.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-16 relative z-10">
                <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center shadow-lg">
                  <Search className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-zinc-300">No matching messages found</p>
                  <p className="text-[11px] text-zinc-500 max-w-xs mx-auto leading-relaxed">
                    We couldn't find any message containing <span className="text-[#00a884] font-semibold">"{chatSearchQuery}"</span> in this thread.
                  </p>
                </div>
                <button
                  onClick={() => setChatSearchQuery('')}
                  className="px-3.5 py-1.5 rounded-lg bg-[#202c33] hover:bg-[#2a3942] border border-zinc-800 text-[10px] font-bold text-zinc-300 transition-colors"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="space-y-3 relative z-10">
                {chatSearchQuery.trim() && (
                  <div className="flex justify-center mb-2">
                    <span className="px-3 py-1 rounded bg-[#202c33] border border-zinc-800 text-[10px] text-zinc-300 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00a884] animate-ping" />
                      Showing matches containing "{chatSearchQuery}"
                    </span>
                  </div>
                )}
                {filteredActiveDms.map(dm => {
                  const isSelf = dm.senderId === currentUser?.id;

                  return (
                    <div
                      key={dm.id}
                      className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`relative max-w-[85%] sm:max-w-md px-3.5 py-2 rounded-xl shadow-md ${
                          isSelf 
                            ? 'bg-[#005c4b] text-zinc-100 rounded-tr-none' 
                            : 'bg-[#202c33] text-zinc-100 rounded-tl-none border border-zinc-800/20'
                        }`}
                      >
                        {/* WhatsApp bubble mini-tail */}
                        <div className={`absolute top-0 w-2 h-2.5 ${
                          isSelf 
                            ? 'right-[-5px] bg-[#005c4b] clip-path-right-tail rounded-tr-sm' 
                            : 'left-[-5px] bg-[#202c33] clip-path-left-tail rounded-tl-sm'
                        }`} />

                        {dm.content && (
                          <p className="text-xs leading-relaxed break-words whitespace-pre-line pb-1.5 pr-12">
                            {highlightText(dm.content, chatSearchQuery)}
                          </p>
                        )}

                        {dm.mediaUrl && (
                          <div className="rounded-lg overflow-hidden border border-zinc-800 bg-black/40 mt-1 max-w-xs">
                            <img 
                              src={dm.mediaUrl} 
                              alt="Attachment" 
                              className="w-full h-auto object-cover max-h-[220px]" 
                              referrerPolicy="no-referrer" 
                            />
                          </div>
                        )}

                        {/* Metadata positioning: aligned elegantly bottom right */}
                        <div className="absolute bottom-1 right-2 flex items-center gap-1 text-[9px] text-zinc-400 select-none">
                          <span>{dm.timestamp}</span>
                          {isSelf && (
                            <CheckCheck className={`w-3.5 h-3.5 ${
                              dm.status === 'read' || dm.id.includes('reply') ? 'text-[#53bdeb]' : 'text-zinc-400'
                            }`} />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* DM Input Form */}
          <div className="p-3.5 bg-[#1f2c34] border-t border-zinc-800 shrink-0">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2 max-w-5xl mx-auto">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                className="hidden"
              />

              <div className="flex items-center gap-1 text-zinc-400">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 rounded-full hover:bg-zinc-700/50 hover:text-zinc-100 transition-colors cursor-pointer"
                  title="Attach Photo"
                >
                  <Image className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  className="p-2.5 rounded-full hover:bg-zinc-700/50 hover:text-zinc-100 transition-colors cursor-pointer"
                  title="Emoji"
                  onClick={() => showToast('Emoji palette coming soon! 😊', 'info')}
                >
                  <Smile className="w-5 h-5" />
                </button>
              </div>

              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                disabled={isRecording}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#2a3942] border-none text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />

              {messageInput.trim() ? (
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-[#00a884] hover:bg-[#008f72] text-zinc-950 font-bold transition-colors shrink-0 shadow-md cursor-pointer"
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSimulatedVoiceNote}
                  disabled={isRecording}
                  className={`p-2.5 rounded-xl transition-colors shrink-0 shadow-md cursor-pointer ${
                    isRecording 
                      ? 'bg-rose-600 text-white animate-pulse' 
                      : 'bg-emerald-600 hover:bg-emerald-500 text-zinc-950'
                  }`}
                  title="Simulate Voice Note"
                >
                  <Mic className="w-4.5 h-4.5" />
                </button>
              )}
            </form>
          </div>

        </div>
      ) : (
        <div className="flex-1 hidden md:flex flex-col items-center justify-center p-8 bg-[#0b141a] relative overflow-y-auto">
          {/* Custom SVG Geometric Doodle Chat Wallpaper overlay */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(#00a884_1px,transparent_1px)] [background-size:16px_16px]" />

          <div className="max-w-xl w-full space-y-8 text-center relative z-10 p-6">
            
            {/* Illustrated Welcoming Card */}
            <div className="relative group max-w-xs mx-auto">
              <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-[#00a884] to-emerald-600 opacity-20 blur-lg group-hover:opacity-35 transition duration-500" />
              <div className="relative rounded-2xl border border-zinc-800 bg-[#111b21] p-1.5 shadow-2xl overflow-hidden">
                <img
                  src={chatEmptyState}
                  alt="Aces Chat Digital Connection"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto aspect-square rounded-xl object-cover"
                />
              </div>
            </div>

            {/* Welcoming Text Header */}
            <div className="space-y-2 max-w-md mx-auto">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                🔒 End-to-End Encrypted
              </span>
              <h3 className="text-xl font-black tracking-tight text-zinc-100 font-display uppercase mt-2">
                Aces Secure Messaging
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Connect instantly with friends on Aces Network. Send rich text messages, share images, and record audio notes in a clean, high-performance environment.
              </p>
            </div>

            {/* Call to Action Controls */}
            <div className="max-w-md mx-auto space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setActiveTab('explore')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#00a884] hover:bg-[#008f72] text-zinc-950 text-xs font-black transition-all cursor-pointer shadow-lg hover:shadow-emerald-950/25 uppercase tracking-wide shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Find Friends on Aces</span>
                </button>

                {friends.length > 0 && (
                  <button
                    onClick={() => setIsNewChatOpen(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-bold transition-all cursor-pointer border border-zinc-700/50 uppercase tracking-wide shrink-0"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    <span>Select Contact ({friends.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick-Add Friends Recommendations Section */}
            <div className="p-5 rounded-2xl bg-[#111b21]/80 border border-zinc-800/80 space-y-4 max-w-lg mx-auto shadow-inner">
              <div className="space-y-1 text-center">
                <h4 className="text-xs font-black text-zinc-200 uppercase tracking-wider flex items-center justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Instant Add Recommended
                </h4>
                <p className="text-[11px] text-zinc-500">
                  Follow some of these creators to instantly initiate a secure direct chat with them here.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {users
                  .filter(u => u.id !== currentUser?.id && u.followersCount % 2 === 0)
                  .slice(0, 3)
                  .map(creator => (
                    <div 
                      key={creator.id}
                      className="p-3 rounded-xl bg-[#202c33]/20 border border-zinc-850 flex flex-col items-center text-center space-y-2.5 hover:border-[#00a884]/40 transition-all"
                    >
                      <div className="relative">
                        <img
                          src={creator.avatar}
                          alt={creator.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover border border-zinc-800"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#111b21] rounded-full" />
                      </div>
                      
                      <div className="leading-tight min-w-0 w-full">
                        <h5 className="text-[11px] font-bold text-zinc-200 truncate">
                          {creator.name}
                        </h5>
                        <span className="text-[9px] text-[#00a884] block truncate">
                          @{creator.handle}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          toggleFollowUser(creator.id);
                          const threadId = 'dm_' + creator.id;
                          setActiveDmThreadId(threadId);
                          showToast(`You are now friends with ${creator.name}! Chat open.`, 'success');
                        }}
                        className="w-full py-1.5 rounded-lg bg-[#00a884]/15 hover:bg-[#00a884] text-[#00a884] hover:text-zinc-950 text-[10px] font-black transition-all cursor-pointer"
                      >
                        + Add & Chat
                      </button>
                    </div>
                  ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. "New Chat" Contact Selection Modal */}
      {isNewChatOpen && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#111b21] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
            
            {/* Modal Header */}
            <div className="px-4 py-3 bg-[#202c33] flex items-center justify-between text-zinc-100 shrink-0">
              <div className="flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-sm font-bold">Select Contact</span>
              </div>
              <button 
                onClick={() => setIsNewChatOpen(false)}
                className="p-1 rounded-full hover:bg-zinc-700/50 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Search */}
            <div className="p-3 border-b border-zinc-900 shrink-0 bg-[#111b21]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                <input
                  type="text"
                  value={contactSearchQuery}
                  onChange={(e) => setContactSearchQuery(e.target.value)}
                  placeholder="Search friends by name..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#202c33] border-none text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Modal Friends List */}
            <div className="flex-1 overflow-y-auto divide-y divide-zinc-900 bg-[#111b21] p-2">
              {friends.length === 0 ? (
                <div className="p-6 text-center space-y-3">
                  <p className="text-xs text-zinc-500">You haven't added any friends on Aces yet!</p>
                  <button
                    onClick={() => {
                      setIsNewChatOpen(false);
                      setActiveTab('explore');
                    }}
                    className="w-full py-2 rounded-lg bg-yellow-400 text-zinc-950 text-xs font-bold hover:bg-yellow-300 transition-colors"
                  >
                    Explore & Add Friends
                  </button>
                </div>
              ) : filteredContacts.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">No matching contacts.</p>
              ) : (
                filteredContacts.map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => handleStartChatWithContact(contact)}
                    className="w-full p-2.5 flex items-center gap-3 hover:bg-[#202c33]/60 rounded-xl transition-all text-left"
                  >
                    <img
                      src={contact.avatar}
                      alt={contact.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-zinc-800 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-zinc-100 truncate">{contact.name}</span>
                        {contact.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </div>
                      <p className="text-[10px] text-zinc-400 truncate">@{contact.handle}</p>
                      <p className="text-[9px] text-zinc-500 truncate mt-0.5">{contact.statusMessage || contact.title}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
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
