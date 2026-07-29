import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Hash, ShieldCheck, Sparkles, Send, Smile, Image, 
  Code, Users, Volume2, Plus, Info, MessageSquare, ChevronRight 
} from 'lucide-react';

export const ServersView: React.FC = () => {
  const { 
    servers, activeServerId, setActiveServerId, 
    activeChannelId, setActiveChannelId, 
    chatMessages, sendChatMessage, toggleChatMessageReaction, 
    currentUser, users, showToast 
  } = useApp();

  const isGaming = activeServerId === 'srv_gaming';
  const isNews = activeServerId === 'srv_news';
  const isReading = activeServerId === 'srv_reading';

  // Dynamic Theme Styling variables
  const accentColor = isGaming ? 'text-red-400' : isNews ? 'text-cyan-400' : isReading ? 'text-emerald-400' : 'text-purple-400';
  const accentBg = isGaming ? 'bg-red-600 hover:bg-red-500' : isNews ? 'bg-cyan-600 hover:bg-cyan-500' : isReading ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-purple-600 hover:bg-purple-500';
  const accentGlow = isGaming ? 'glow-red shadow-[0_0_12px_rgba(239,68,68,0.4)] border-red-500/50' : isNews ? 'glow-cyan shadow-[0_0_12px_rgba(6,182,212,0.4)] border-cyan-500/50' : isReading ? 'glow-green shadow-[0_0_12px_rgba(16,185,129,0.4)] border-emerald-500/50' : 'glow-purple shadow-[0_0_12px_rgba(147,51,234,0.4)] border-purple-500/50';
  const accentBorder = isGaming ? 'border-red-500/40' : isNews ? 'border-cyan-500/40' : isReading ? 'border-emerald-500/40' : 'border-purple-500/40';
  const accentFocusBorder = isGaming ? 'focus:border-red-500' : isNews ? 'focus:border-cyan-500' : isReading ? 'focus:border-emerald-500' : 'focus:border-purple-500';
  const accentMutedBg = isGaming ? 'bg-red-950/30' : isNews ? 'bg-cyan-950/30' : isReading ? 'bg-emerald-950/30' : 'bg-purple-950/30';
  const accentText = isGaming ? 'text-red-300' : isNews ? 'text-cyan-300' : isReading ? 'text-emerald-300' : 'text-purple-300';

  const [messageInput, setMessageInput] = useState('');
  const [codeSnippetOpen, setCodeSnippetOpen] = useState(false);
  const [codeLang, setCodeLang] = useState('css');
  const [codeText, setCodeText] = useState('');
  const [showEmojiPickerForMsg, setShowEmojiPickerForMsg] = useState<string | null>(null);
  const [isMembersDrawerOpen, setIsMembersDrawerOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter servers to respect user preference and enabled toggles
  const filteredServers = servers.filter(server => {
    if (server.id === 'srv_gaming') {
      return currentUser?.preference === 'Gaming' && currentUser?.preferenceEnabled !== false;
    }
    if (server.id === 'srv_news') {
      return currentUser?.preference === 'Latest News' && currentUser?.preferenceEnabled !== false;
    }
    if (server.id === 'srv_reading') {
      return currentUser?.preference === 'Reading' && currentUser?.preferenceEnabled !== false;
    }
    return true; // General servers are always visible
  });

  const activeServer = filteredServers.find(s => s.id === activeServerId) || filteredServers[0] || servers[0];
  const activeChannel = activeServer?.channels.find(c => c.id === activeChannelId) || activeServer?.channels[0];
  const currentMessages = (activeChannel && chatMessages[activeChannel.id]) || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() && !codeText.trim()) return;

    sendChatMessage(
      messageInput, 
      codeSnippetOpen && codeText.trim() ? { language: codeLang, code: codeText } : undefined
    );

    setMessageInput('');
    setCodeText('');
    setCodeSnippetOpen(false);
  };

  const handleImageAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          sendChatMessage('', undefined, evt.target.result as string);
          showToast('Image shared in channel stream', 'purple');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const quickEmojis = ['🔥', '✨', '💎', '🚀', '🧠', '❤️', '👏', '👀'];

  return (
    <div className="w-full h-[calc(100vh-5rem)] flex flex-col md:flex-row rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden shadow-2xl">
      
      {/* Column 1: Servers List Bar */}
      <div className="w-full md:w-64 border-r border-zinc-800/80 bg-zinc-900/60 flex flex-col shrink-0">
        
        {/* Server Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-100 font-display flex items-center gap-2">
            <span className="text-lg">{activeServer.icon}</span>
            <span className="truncate">{activeServer.name}</span>
          </h2>
          <span className="text-[10px] text-zinc-400 font-mono px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700">
            {(activeServer.memberCount / 1000).toFixed(1)}k
          </span>
        </div>

        {/* Server Selection Chips */}
        <div className="p-2 border-b border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {filteredServers.map(srv => {
            const isSelected = srv.id === activeServerId;
            let srvStyle = 'bg-zinc-850 text-zinc-400 hover:text-zinc-200';
            if (isSelected) {
              if (srv.id === 'srv_gaming') {
                srvStyle = 'bg-red-600 text-white font-bold shadow-[0_0_12px_rgba(239,68,68,0.55)] glow-red';
              } else if (srv.id === 'srv_news') {
                srvStyle = 'bg-cyan-600 text-white font-bold shadow-[0_0_12px_rgba(6,182,212,0.55)] glow-cyan';
              } else if (srv.id === 'srv_reading') {
                srvStyle = 'bg-emerald-600 text-white font-bold shadow-[0_0_12px_rgba(16,185,129,0.55)] glow-green';
              } else {
                srvStyle = 'bg-purple-600 text-white font-bold shadow-[0_0_12px_rgba(147,51,234,0.55)] glow-purple';
              }
            }
            return (
              <button
                key={srv.id}
                onClick={() => {
                  setActiveServerId(srv.id);
                  if (srv.channels.length > 0) setActiveChannelId(srv.channels[0].id);
                }}
                className={`p-2 rounded-xl text-sm transition-all shrink-0 cursor-pointer ${srvStyle}`}
                title={srv.name}
              >
                {srv.icon}
              </button>
            );
          })}
        </div>

        {/* Channels List */}
        <div className="p-3 flex-1 overflow-y-auto space-y-3">
          <p className="px-2 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
            Discussion Channels
          </p>

          <div className="space-y-1">
            {activeServer.channels.map(chan => {
              const isChanActive = chan.id === activeChannelId;
              return (
                <button
                  key={chan.id}
                  onClick={() => setActiveChannelId(chan.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isChanActive 
                      ? `${accentMutedBg} ${accentText} border ${accentBorder}` 
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Hash className={`w-4 h-4 ${isChanActive ? accentColor : 'text-zinc-500'}`} />
                    <span className="truncate">{chan.name}</span>
                  </div>
                  {chan.type === 'announcement' && (
                    <Volume2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Toggle Members List */}
        <button
          onClick={() => setIsMembersDrawerOpen(!isMembersDrawerOpen)}
          className="md:hidden p-3 border-t border-zinc-800 text-xs font-bold text-zinc-400 hover:text-zinc-200 flex items-center justify-between"
        >
          <span className="flex items-center gap-2">
            <Users className={`w-4 h-4 ${accentColor}`} />
            <span>Online Members</span>
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Column 2: Central Chat Stream Pane */}
      <div className="flex-1 flex flex-col bg-zinc-950 relative min-w-0">
        
        {/* Channel Stream Header */}
        <div className="px-4 py-3 border-b border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Hash className={`w-5 h-5 ${accentColor} shrink-0`} />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-zinc-100 truncate">{activeChannel?.name}</h3>
              <p className="text-[11px] text-zinc-400 truncate">{activeChannel?.topic}</p>
            </div>
          </div>

          <button
            onClick={() => setIsMembersDrawerOpen(!isMembersDrawerOpen)}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-white transition-colors"
          >
            <Users className={`w-3.5 h-3.5 ${accentColor}`} />
            <span>Online Members</span>
          </button>
        </div>

        {/* Messages Stream Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {currentMessages.length === 0 ? (
            <div className="text-center py-12 px-4 text-zinc-500 space-y-2">
              <MessageSquare className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm font-medium">Welcome to #{activeChannel?.name}!</p>
              <p className="text-xs">Be the first to send a message or code snippet to the community.</p>
            </div>
          ) : (
            currentMessages.map(msg => {
              const msgAuthor = users.find(u => u.id === msg.authorId);
              const isMsgAuthorVip = msgAuthor ? msgAuthor.isVip : msg.authorIsVip;
              const isMsgAuthorVerified = msgAuthor ? msgAuthor.isVerified : msg.authorIsVerified;
              
              return (
                <div key={msg.id} className="flex items-start gap-3 group relative">
                  <img
                    src={msg.authorAvatar}
                    alt={msg.authorName}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-zinc-800 shrink-0 mt-0.5"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-zinc-100">{msg.authorName}</span>
                      {isMsgAuthorVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                      {isMsgAuthorVip && isMsgAuthorVerified && (
                        <span className="px-1.5 py-0.2 text-[9px] font-extrabold rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          VIP
                        </span>
                      )}
                      <span className="text-[10px] text-zinc-500 font-mono">{msg.timestamp}</span>
                    </div>

                  {msg.content && (
                    <p className="text-xs text-zinc-200 mt-1 leading-relaxed whitespace-pre-line">
                      {msg.content}
                    </p>
                  )}

                  {msg.codeSnippet && (
                    <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-900/90 overflow-hidden text-xs font-mono max-w-lg">
                      <div className="px-3 py-1 bg-zinc-850 text-zinc-400 text-[10px] uppercase font-bold border-b border-zinc-800">
                        {msg.codeSnippet.language}
                      </div>
                      <pre className="p-3 text-purple-200 overflow-x-auto">
                        <code>{msg.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  {msg.mediaUrl && (
                    <div className="mt-2 rounded-xl overflow-hidden max-w-sm border border-zinc-800">
                      <img src={msg.mediaUrl} alt="Attached" className="w-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  )}

                  {/* Reaction Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {msg.reactions.map((rx, idx) => (
                      <button
                        key={idx}
                        onClick={() => toggleChatMessageReaction(activeChannel.id, msg.id, rx.emoji)}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                          currentUser && rx.users.includes(currentUser.id)
                            ? 'bg-purple-950/60 border-purple-500/60 text-purple-200 font-bold'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <span>{rx.emoji}</span>
                        <span className="text-[10px] font-mono">{rx.count}</span>
                      </button>
                    ))}

                    {/* Add Reaction Button */}
                    <button
                      onClick={() => setShowEmojiPickerForMsg(showEmojiPickerForMsg === msg.id ? null : msg.id)}
                      className="p-1 rounded-full text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Smile className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quick Emoji Picker Popover */}
                  {showEmojiPickerForMsg === msg.id && (
                    <div className="mt-1 p-1.5 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center gap-1 w-fit shadow-xl z-20">
                      {quickEmojis.map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => {
                            toggleChatMessageReaction(activeChannel.id, msg.id, emoji);
                            setShowEmojiPickerForMsg(null);
                          }}
                          className="p-1 hover:bg-zinc-800 rounded transition-colors text-sm"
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

        {/* Code Snippet Drawer */}
        {codeSnippetOpen && (
          <div className="p-3 bg-zinc-900 border-t border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
              <span className="flex items-center gap-1">
                <Code className="w-4 h-4 text-purple-400" />
                Attach Code Snippet
              </span>
              <select
                value={codeLang}
                onChange={(e) => setCodeLang(e.target.value)}
                className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-xs text-zinc-300"
              >
                <option value="css">CSS / Tailwind</option>
                <option value="typescript">TypeScript</option>
                <option value="glsl">GLSL</option>
                <option value="rust">Rust</option>
              </select>
            </div>
            <textarea
              value={codeText}
              onChange={(e) => setCodeText(e.target.value)}
              placeholder="// Paste your code block here..."
              rows={3}
              className={`w-full p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs ${accentText} focus:outline-none`}
            />
          </div>
        )}

        {/* Message Input Box */}
        <div className="p-3 bg-zinc-900/80 border-t border-zinc-800/80 shrink-0">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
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
              className="p-2.5 rounded-xl bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors shrink-0"
              title="Attach Photo"
            >
              <Image className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCodeSnippetOpen(!codeSnippetOpen)}
              className={`p-2.5 rounded-xl transition-all shrink-0 ${
                codeSnippetOpen 
                  ? `${isGaming ? 'bg-red-600' : isNews ? 'bg-cyan-600' : isReading ? 'bg-emerald-600' : 'bg-purple-600'} text-white ${accentGlow}` 
                  : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
              title="Toggle Code Block"
            >
              <Code className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder={`Message #${activeChannel?.name} as ${currentUser?.name || 'Creator'}...`}
              className={`flex-1 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none ${accentFocusBorder}`}
            />

            <button
              type="submit"
              className={`p-2.5 rounded-xl text-white transition-all shrink-0 shadow-md ${
                isGaming 
                  ? 'bg-red-600 hover:bg-red-500 shadow-red-900/20' 
                  : isNews 
                  ? 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-900/20' 
                  : isReading 
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20' 
                  : 'bg-purple-600 hover:bg-purple-500 shadow-purple-900/30'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* Column 3: Online Server Members Drawer */}
      {(isMembersDrawerOpen || window.innerWidth >= 1024) && (
        <div className="w-full md:w-56 border-l border-zinc-800/80 bg-zinc-900/60 p-4 shrink-0 flex flex-col space-y-4">
          <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase flex items-center justify-between">
            <span>Online Atelier Members</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </p>

          <div className="space-y-3 overflow-y-auto flex-1">
            {users.map(u => (
              <div key={u.id} className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <img
                    src={u.avatar}
                    alt={u.name}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-zinc-700"
                  />
                  <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-zinc-950 ${
                    u.status === 'online' ? 'bg-emerald-500' : u.status === 'in_atelier' ? 'bg-purple-400' : 'bg-amber-500'
                  }`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-zinc-200 truncate">{u.name}</span>
                    {u.isVerified && <ShieldCheck className="w-3 h-3 text-purple-400 shrink-0" />}
                  </div>
                  <p className="text-[10px] text-zinc-500 truncate">{u.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
