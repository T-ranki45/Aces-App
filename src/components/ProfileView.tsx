import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, Sparkles, MapPin, Globe, Edit3, 
  UserPlus, Bookmark, Heart, Grid, Crown, X, Save, LogOut,
  MessageCircle, Share2, Send, Terminal, MessageSquare, Camera,
  ChevronLeft, ChevronRight
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { 
    currentUser, users, activeProfileViewId, 
    posts, toggleFollowUser, updateCurrentUserProfile, 
    setIsProfileSwitcherOpen, logout, toggleLikePost,
    toggleBookmarkPost, addCommentToPost, toggleLikeComment,
    setActiveProfileViewId, startDmWithUser, setActiveTab: setAppContextTab
  } = useApp();

  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'liked'>('posts');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [modalCommentText, setModalCommentText] = useState('');

  // Edit profile state
  const [editName, setEditName] = useState(currentUser.name);
  const [editTitle, setEditTitle] = useState(currentUser.title);
  const [editBio, setEditBio] = useState(currentUser.bio);
  const [editWebsite, setEditWebsite] = useState(currentUser.website || '');
  const [editLocation, setEditLocation] = useState(currentUser.location || '');
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar);
  const [editBanner, setEditBanner] = useState(currentUser.banner);
  const [editPreference, setEditPreference] = useState(currentUser.preference || 'Gaming');
  const [editPreferenceEnabled, setEditPreferenceEnabled] = useState(currentUser.preferenceEnabled !== false);

  const displayedUser = users.find(u => u.id === activeProfileViewId) || currentUser;
  const isOwnProfile = displayedUser.id === currentUser.id;

  const userPosts = posts.filter(p => p.authorId === displayedUser.id);
  const savedPosts = posts.filter(p => p.isBookmarked);
  const likedPosts = posts.filter(p => p.isLiked);

  const activeTabPosts = 
    activeTab === 'posts' ? userPosts :
    activeTab === 'saved' ? savedPosts :
    likedPosts;

  const totalLikes = userPosts.reduce((acc, p) => acc + p.likesCount, 0) + (displayedUser.simulatedLikes || 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUserProfile({
      name: editName,
      title: editTitle,
      bio: editBio,
      website: editWebsite,
      location: editLocation,
      avatar: editAvatar,
      banner: editBanner,
      preference: editPreference,
      preferenceEnabled: editPreferenceEnabled
    });
    setIsEditModalOpen(false);
  };

  // Find current live version of selected post to reflect instant likes, bookmarks, and comments
  const liveSelectedPost = posts.find(p => p.id === selectedPost?.id);

  const handleModalCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalCommentText.trim() || !liveSelectedPost) return;
    addCommentToPost(liveSelectedPost.id, modalCommentText);
    setModalCommentText('');
  };

  const isVerifiedCreator = displayedUser.isVip && displayedUser.isVerified;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      
      {/* Profile Header Card */}
      <div className="relative rounded-3xl overflow-hidden border border-zinc-800/80 bg-zinc-900/80 shadow-2xl">
        
        {/* Banner Graphic */}
        <div className="h-36 sm:h-48 w-full relative bg-zinc-950">
          <img
            src={displayedUser.banner}
            alt="Cover Banner"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-[#121214]/50 to-transparent" />
        </div>

        {/* Centered Avatar and Info */}
        <div className="flex flex-col items-center text-center relative -mt-16 sm:-mt-20 pb-6 px-4">
          
          <div className="relative group mb-4 shrink-0">
            <img
              src={displayedUser.avatar}
              alt={displayedUser.name}
              referrerPolicy="no-referrer"
              className="w-28 h-28 md:w-32 md:h-32 rounded-full object-cover border-4 border-zinc-950 shadow-2xl transition-all duration-300 group-hover:brightness-90"
            />
            {isOwnProfile && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer text-[10px] font-black"
              >
                <Camera className="w-5 h-5 mb-1 text-zinc-200" />
                EDIT
              </button>
            )}
            {isVerifiedCreator && (
              <span className="absolute bottom-1 right-1 p-1 rounded-full bg-purple-600 text-white shadow-lg border-2 border-zinc-950">
                <Sparkles className="w-4 h-4" />
              </span>
            )}
          </div>

          <div className="space-y-1.5 max-w-lg">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-zinc-100 font-display tracking-wide">
                {displayedUser.name}
              </h1>
              {displayedUser.isVerified && (
                <ShieldCheck className="w-5 h-5 text-purple-400" title="Verified Creator" />
              )}
              {isVerifiedCreator && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-purple-100 border border-purple-400/30 shadow-[0_0_12px_rgba(168,85,247,0.3)]">
                  <Crown className="w-3 h-3 text-amber-300" />
                  VIP Creator
                </span>
              )}
              {displayedUser.preference && displayedUser.preferenceEnabled !== false && (
                <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded border tracking-wide uppercase ${
                  displayedUser.preference === 'Gaming' 
                    ? 'bg-red-500/10 text-red-400 border-red-500/20'
                    : displayedUser.preference === 'Latest News'
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  {displayedUser.preference === 'Gaming' ? '🎮 Gaming' : displayedUser.preference === 'Latest News' ? '📰 News' : '📚 Reading'}
                </span>
              )}
            </div>

            <p className="text-xs text-zinc-400">@{displayedUser.handle} • {displayedUser.title}</p>
          </div>

          {/* Bio description */}
          {displayedUser.bio && (
            <p className="text-xs text-zinc-300 leading-relaxed max-w-md mt-3.5 px-4 font-medium">
              {displayedUser.bio}
            </p>
          )}

          {/* Location and Web Link */}
          {(displayedUser.location || displayedUser.website) && (
            <div className="flex items-center justify-center gap-4 text-xs text-zinc-500 mt-3 flex-wrap">
              {displayedUser.location && (
                <span className="flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                  {displayedUser.location}
                </span>
              )}

              {displayedUser.website && (
                <a 
                  href={displayedUser.website.startsWith('http') ? displayedUser.website : `https://${displayedUser.website}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center gap-1 text-purple-400 hover:text-purple-300 hover:underline font-bold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{displayedUser.website.replace(/^https?:\/\//, '')}</span>
                </a>
              )}
            </div>
          )}

          {/* TikTok style counters (Following, Followers, Likes) */}
          <div className="flex items-center justify-center gap-8 mt-5 py-3.5 px-6 border-y border-zinc-800/50 w-full max-w-sm">
            <div className="text-center">
              <span className="block text-base font-black text-zinc-100">{displayedUser.followingCount}</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Following</span>
            </div>
            <div className="text-center border-x border-zinc-800/50 px-8">
              <span className="block text-base font-black text-zinc-100">{displayedUser.followersCount.toLocaleString()}</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Followers</span>
            </div>
            <div className="text-center">
              <span className="block text-base font-black text-zinc-100">{totalLikes.toLocaleString()}</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Likes</span>
            </div>
          </div>

          {/* Actions Row */}
          <div className="flex items-center justify-center gap-2 mt-5 w-full max-w-md px-4">
            {isOwnProfile ? (
              <>
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-bold border border-zinc-850 transition-colors"
                >
                  <Edit3 className="w-4 h-4 text-zinc-400" />
                  <span>Edit Profile</span>
                </button>

                <button
                  onClick={() => setIsProfileSwitcherOpen(true)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600/10 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/20 text-xs font-bold transition-all cursor-pointer"
                >
                  <Crown className="w-4 h-4 text-purple-400" />
                  <span>Switch Accounts</span>
                </button>

                <button
                  onClick={logout}
                  className="p-2.5 rounded-xl bg-zinc-900 hover:bg-red-950/20 text-zinc-400 hover:text-red-400 border border-zinc-850 hover:border-red-900/30 transition-all cursor-pointer"
                  title="Sign out of current account"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => toggleFollowUser(displayedUser.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-900/20 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Follow Creator</span>
                </button>
                
                <button
                  onClick={() => {
                    startDmWithUser(displayedUser);
                    setAppContextTab('messages');
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold border border-zinc-850 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-zinc-400" />
                  <span>Message</span>
                </button>
              </>
            )}
          </div>

          {/* VIP Creator Verification Roadmap & Simulation Tools */}
          {isOwnProfile && (
            <div className="w-full max-w-md mt-6 p-4 rounded-2xl bg-zinc-950/60 border border-zinc-850 text-left space-y-4 shadow-xl">
              <div className="flex items-center gap-2">
                <Crown className={`w-5 h-5 ${isVerifiedCreator ? 'text-amber-400' : 'text-zinc-500'}`} />
                <span className="text-xs font-bold text-zinc-200">
                  {isVerifiedCreator ? 'VIP Creator Badge Unlocked!' : 'VIP Creator Verification Status'}
                </span>
              </div>

              {!isVerifiedCreator ? (
                <div className="space-y-3">
                  <p className="text-[11px] text-zinc-400 leading-normal">
                    To receive your VIP Creator badge and star, reach the network milestone of <strong className="text-purple-300">10,000 followers</strong> and <strong className="text-purple-300">1,000,000 likes</strong>.
                  </p>
                  
                  {/* Followers Progress */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-zinc-400">Followers Milestone</span>
                      <span className="text-zinc-300">
                        {displayedUser.followersCount.toLocaleString()} / 10,000
                      </span>
                    </div>
                    <div className="w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-purple-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (displayedUser.followersCount / 10000) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Likes Progress */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-zinc-400">Likes Milestone</span>
                      <span className="text-zinc-300">
                        {totalLikes.toLocaleString()} / 1,000,000
                      </span>
                    </div>
                    <div className="w-full bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-purple-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (totalLikes / 1000000) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center">
                  <p className="text-xs text-purple-200 font-bold">
                    🎉 You are officially a verified VIP Creator!
                  </p>
                  <p className="text-[10px] text-purple-400 mt-1">
                    Your exclusive VIP badge is now live across your posts and active chats.
                  </p>
                </div>
              )}

              {/* Developer Simulation Controls */}
              <div className="pt-3 border-t border-zinc-900 space-y-2">
                <span className="block text-[9px] font-black tracking-wider uppercase text-zinc-500">
                  ♠️ Developer Simulation Panel
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateCurrentUserProfile({ followersCount: displayedUser.followersCount + 5000 })}
                    className="py-1.5 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold text-zinc-300 hover:text-purple-300 transition-colors cursor-pointer"
                  >
                    +5,000 Followers
                  </button>
                  <button
                    onClick={() => updateCurrentUserProfile({ simulatedLikes: (displayedUser.simulatedLikes || 0) + 250000 })}
                    className="py-1.5 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold text-zinc-300 hover:text-purple-300 transition-colors cursor-pointer"
                  >
                    +250,000 Likes
                  </button>
                  <button
                    onClick={() => updateCurrentUserProfile({ followersCount: 11200, simulatedLikes: 1000000 })}
                    className="py-1.5 px-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold transition-all cursor-pointer shadow-sm shadow-purple-900/30"
                  >
                    Instantly Verify
                  </button>
                  <button
                    onClick={() => updateCurrentUserProfile({ followersCount: 0, simulatedLikes: 0 })}
                    className="py-1.5 px-2.5 rounded-lg bg-zinc-900 hover:bg-red-950/30 border border-zinc-800 text-[10px] font-bold text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    Reset Stats
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Centered Minimalist Tab Bar */}
      <div className="flex justify-center items-center border-b border-zinc-800/80 mb-6">
        <div className="flex items-center gap-8">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 py-3 px-1 text-xs font-bold transition-all relative ${
              activeTab === 'posts' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Posts ({userPosts.length})</span>
            {activeTab === 'posts' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full" />
            )}
          </button>

          {isOwnProfile && (
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 py-3 px-1 text-xs font-bold transition-all relative ${
                activeTab === 'saved' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved ({savedPosts.length})</span>
              {activeTab === 'saved' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full" />
              )}
            </button>
          )}

          <button
            onClick={() => setActiveTab('liked')}
            className={`flex items-center gap-2 py-3 px-1 text-xs font-bold transition-all relative ${
              activeTab === 'liked' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Liked ({likedPosts.length})</span>
            {activeTab === 'liked' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* TikTok Style Content Grid */}
      <div className="space-y-4">
        {activeTabPosts.length === 0 ? (
          <p className="text-xs text-zinc-500 py-16 text-center font-medium">No posts found under this category.</p>
        ) : (
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
            {activeTabPosts.map(p => {
              const hasImage = !!p.mediaUrl;
              const isCode = p.mediaType === 'code';
              
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPost(p)}
                  className="relative aspect-[3/4] rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800/60 group cursor-pointer hover:border-purple-500/50 transition-all duration-300"
                >
                  {hasImage ? (
                    <img
                      src={p.mediaUrl}
                      alt={p.content}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : isCode ? (
                    <div className="absolute inset-0 p-3 flex flex-col justify-between bg-gradient-to-b from-[#18181b] to-[#09090b] text-left">
                      <div className="flex items-center gap-1 text-purple-400 font-mono text-[9px] uppercase tracking-wider">
                        <Terminal className="w-3 h-3" />
                        <span>{p.codeSnippet?.language || 'code'}</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-mono line-clamp-4 leading-relaxed mt-2 overflow-hidden break-all">
                        {p.codeSnippet?.code}
                      </p>
                      <div className="h-4" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 p-3.5 flex flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 text-left">
                      <p className="text-[11px] sm:text-xs text-zinc-300 leading-relaxed font-medium line-clamp-5 overflow-hidden">
                        {p.content}
                      </p>
                      <div className="h-4" />
                    </div>
                  )}
                  
                  {/* Bottom overlay statistics always visible on mobile, hover visible on desktop */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2.5">
                    <div className="flex items-center gap-3 text-white text-[10px] sm:text-xs font-black">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                        {p.likesCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3.5 h-3.5 text-zinc-200" />
                        {p.commentsCount}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* TikTok Style Post Inspection Modal */}
      {(() => {
        if (!selectedPost || !liveSelectedPost) return null;
        
        const currentIndex = activeTabPosts.findIndex(p => p.id === liveSelectedPost.id);
        const handlePrevPost = () => {
          if (currentIndex > 0) {
            setSelectedPost(activeTabPosts[currentIndex - 1]);
          }
        };
        const handleNextPost = () => {
          if (currentIndex < activeTabPosts.length - 1) {
            setSelectedPost(activeTabPosts[currentIndex + 1]);
          }
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-200">
            <div className="relative w-full max-w-5xl h-[90vh] md:h-[80vh] bg-[#0c0c0e] border border-zinc-800 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
              
              {/* Close Button on Modal */}
              <button
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 z-40 p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all backdrop-blur cursor-pointer"
                title="Close"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              {/* LEFT SECTION: Visual Screen / Content Display */}
              <div className="w-full md:w-[55%] h-[40%] md:h-full bg-black relative flex items-center justify-center border-b md:border-b-0 md:border-r border-zinc-900">
                
                {/* Navigation Overlays */}
                {currentIndex > 0 && (
                  <button
                    onClick={handlePrevPost}
                    className="absolute left-4 z-40 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-800 text-white/80 hover:text-white border border-zinc-800/80 transition-all cursor-pointer shadow-lg hover:scale-105"
                    title="Previous Post"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                {currentIndex < activeTabPosts.length - 1 && (
                  <button
                    onClick={handleNextPost}
                    className="absolute right-4 z-40 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-800 text-white/80 hover:text-white border border-zinc-800/80 transition-all cursor-pointer shadow-lg hover:scale-105"
                    title="Next Post"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              {liveSelectedPost.mediaUrl ? (
                <>
                  <div className="absolute inset-0 bg-cover bg-center blur-3xl opacity-30 select-none pointer-events-none" style={{ backgroundImage: `url(${liveSelectedPost.mediaUrl})` }} />
                  <img
                    src={liveSelectedPost.mediaUrl}
                    alt={liveSelectedPost.content}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain relative z-10"
                  />
                </>
              ) : liveSelectedPost.mediaType === 'code' ? (
                <div className="w-full h-full p-6 flex flex-col justify-between overflow-y-auto font-mono text-xs text-left">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                      <div className="flex items-center gap-1.5 text-purple-400 text-[10px] uppercase font-black tracking-wider">
                        <Terminal className="w-4 h-4" />
                        <span>{liveSelectedPost.codeSnippet?.language || 'code'}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500">Snippet Code</span>
                    </div>
                    <pre className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/50 overflow-x-auto text-zinc-200 leading-relaxed font-mono whitespace-pre text-left max-h-[160px] md:max-h-none">
                      <code>{liveSelectedPost.codeSnippet?.code}</code>
                    </pre>
                  </div>
                  <div className="text-[10px] text-zinc-500 border-t border-zinc-900 pt-3 mt-4">
                    Pulse Interactive Developer Stack
                  </div>
                </div>
              ) : (
                <div className="p-8 w-full max-w-md text-left space-y-4">
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <p className="text-sm md:text-base text-zinc-200 font-semibold leading-relaxed whitespace-pre-line">
                    "{liveSelectedPost.content}"
                  </p>
                  <div className="h-0.5 w-12 bg-purple-600 rounded-full" />
                </div>
              )}
            </div>

            {/* RIGHT SECTION: Profile Info & Comment Drawer */}
            <div className="w-full md:w-[45%] h-[60%] md:h-full flex flex-col bg-zinc-950">
              
              {/* Creator Info Row */}
              <div className="p-4 border-b border-zinc-900 flex items-center justify-between shrink-0">
                <button
                  onClick={() => {
                    setActiveProfileViewId(liveSelectedPost.authorId);
                    setSelectedPost(null); 
                  }}
                  className="flex items-center gap-2.5 text-left group"
                >
                  <div className="relative shrink-0">
                    <img
                      src={liveSelectedPost.authorAvatar}
                      alt={liveSelectedPost.authorName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-zinc-800 group-hover:border-purple-500 transition-colors"
                    />
                    {liveSelectedPost.authorIsVip && liveSelectedPost.authorIsVerified && (
                      <span className="absolute -bottom-0.5 -right-0.5 p-0.5 rounded-full bg-purple-600 text-white">
                        <Sparkles className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-xs font-bold text-zinc-200 group-hover:text-purple-300 transition-colors truncate">
                        {liveSelectedPost.authorName}
                      </span>
                      {liveSelectedPost.authorIsVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                    </div>
                    <p className="text-[10px] text-zinc-500 truncate">@{liveSelectedPost.authorHandle}</p>
                  </div>
                </button>

                {liveSelectedPost.authorId !== currentUser.id && (
                  <button
                    onClick={() => toggleFollowUser(liveSelectedPost.authorId)}
                    className="px-3 py-1 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-black transition-all cursor-pointer"
                  >
                    Follow
                  </button>
                )}
              </div>

              {/* Scrollable Post details & comments list */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                {/* Post caption text description */}
                <div className="space-y-1.5 pb-3 border-b border-zinc-900 text-left">
                  {liveSelectedPost.mediaUrl && (
                    <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                      {liveSelectedPost.content}
                    </p>
                  )}
                  {liveSelectedPost.tags && liveSelectedPost.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {liveSelectedPost.tags.map((tag: string, i: number) => (
                        <span key={i} className="text-[10px] font-black text-purple-400">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-[9px] text-zinc-600 font-medium">
                    Published • {liveSelectedPost.timestamp}
                  </p>
                </div>

                {/* Engagement indicators bar */}
                <div className="flex items-center justify-between py-1 px-1">
                  <div className="flex items-center gap-4">
                    {/* Like button */}
                    <button
                      onClick={() => toggleLikePost(liveSelectedPost.id)}
                      className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${liveSelectedPost.isLiked ? 'text-red-500 fill-red-500' : 'text-zinc-400'}`} />
                      <span>{liveSelectedPost.likesCount}</span>
                    </button>

                    {/* Bookmark button */}
                    <button
                      onClick={() => toggleBookmarkPost(liveSelectedPost.id)}
                      className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-yellow-500 transition-colors cursor-pointer"
                    >
                      <Bookmark className={`w-4 h-4 ${liveSelectedPost.isBookmarked ? 'text-yellow-500 fill-yellow-500' : 'text-zinc-400'}`} />
                      <span>{liveSelectedPost.isBookmarked ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-mono">
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{liveSelectedPost.sharesCount} shares</span>
                  </div>
                </div>

                {/* Section header: Comments count */}
                <div className="pt-2 border-t border-zinc-900/60 text-left">
                  <h4 className="text-xs font-black text-zinc-300 tracking-wide uppercase">
                    Comments ({liveSelectedPost.comments.length})
                  </h4>
                </div>

                {/* Comments Scrollable Stream */}
                <div className="space-y-3 pt-1 text-left">
                  {liveSelectedPost.comments.length === 0 ? (
                    <div className="text-center py-8 text-zinc-600 space-y-1">
                      <MessageCircle className="w-7 h-7 mx-auto stroke-[1.5]" />
                      <p className="text-[10px] font-bold text-zinc-500">No comments yet</p>
                      <p className="text-[9px] text-zinc-600">Be the first to share your thoughts!</p>
                    </div>
                  ) : (
                    liveSelectedPost.comments.map((comment: any) => (
                      <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                        <img
                          src={comment.authorAvatar}
                          alt={comment.authorName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover border border-zinc-900 mt-0.5 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-zinc-300 text-[11px]">{comment.authorName}</span>
                            {comment.authorIsVerified && <ShieldCheck className="w-3 h-3 text-purple-400" />}
                            <span className="text-[9px] text-zinc-500 font-mono">{comment.timestamp}</span>
                          </div>
                          <p className="text-zinc-400 text-[11px] leading-relaxed break-words">
                            {comment.content}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleLikeComment(liveSelectedPost.id, comment.id)}
                          className="p-1 text-zinc-600 hover:text-red-500 transition-colors mt-0.5 shrink-0 cursor-pointer"
                          title="Like Comment"
                        >
                          <Heart className={`w-3 h-3 ${comment.isLiked ? 'text-red-500 fill-red-500' : 'text-zinc-600'}`} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* STICKY BOTTOM COMMENT FORM */}
              <div className="p-3 bg-zinc-950 border-t border-zinc-900 shrink-0">
                <form onSubmit={handleModalCommentSubmit} className="flex items-center gap-2">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-zinc-800 shrink-0"
                  />
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={modalCommentText}
                      onChange={(e) => setModalCommentText(e.target.value)}
                      placeholder={`Add comment as ${currentUser.name.split(' ')[0]}...`}
                      className="w-full pl-3 pr-9 py-2 rounded-xl bg-zinc-900 border border-zinc-800/85 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-600"
                    />
                    <button
                      type="submit"
                      disabled={!modalCommentText.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-purple-500 hover:text-purple-400 disabled:opacity-30 disabled:text-zinc-600 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>

            </div>

          </div>
        </div>
      )})}

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-base font-bold text-zinc-100 font-display">Edit VIP Profile</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-left">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Title / Profession</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 resize-none focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Location</label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Website</label>
                  <input
                    type="text"
                    value={editWebsite}
                    onChange={(e) => setEditWebsite(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>
              </div>

              {/* Preference server edit settings */}
              <div className="pt-3 border-t border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase block">Preference Server</label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={editPreferenceEnabled}
                      onChange={(e) => setEditPreferenceEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-300 after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-600"></div>
                    <span className="ml-1.5 text-[10px] text-zinc-400">{editPreferenceEnabled ? 'Enabled' : 'Disabled'}</span>
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditPreference('Gaming')}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                      editPreference === 'Gaming'
                        ? 'bg-red-950/30 border-red-500/50 text-red-300 shadow-[0_0_8px_rgba(239,68,68,0.25)]'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    🎮 Gaming
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditPreference('Latest News')}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                      editPreference === 'Latest News'
                        ? 'bg-cyan-950/30 border-cyan-500/50 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.25)]'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    📰 News
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditPreference('Reading')}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                      editPreference === 'Reading'
                        ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.25)]'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    📚 Reading
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
