import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Post, User } from '../types';
import { PostCard } from './PostCard';
import { 
  Search, Compass, Flame, Sparkles, ShieldCheck, 
  Grid, UserPlus, ArrowUpRight, Heart, MessageSquare, X, 
  UserCheck, Smile, Sparkle, HelpCircle, Users, Check, Plus
} from 'lucide-react';

export const ExploreView: React.FC = () => {
  const { 
    posts, users, currentUser, 
    trendingTopics, searchQuery, setSearchQuery, 
    toggleFollowUser, startDmWithUser, 
    setActiveProfileViewId, setActiveTab,
    showToast
  } = useApp();

  const [selectedMediaPost, setSelectedMediaPost] = useState<Post | null>(null);
  const [dismissedUserIds, setDismissedUserIds] = useState<string[]>([]);

  // Helpers to calculate follow status
  const isFollowingUser = (user: User) => {
    return user.followersCount % 2 === 1;
  };

  const otherUsers = users.filter(u => u.id !== currentUser?.id);

  // Snapchat-style sections based on follow status:
  // 1. "Added Me": Designated creators (e.g., Elena and Maya) who "follow" the current user, but the current user has not followed back.
  const addedMeUsers = otherUsers.filter(u => {
    const isSpecialAddedMe = u.id === 'usr_elena' || u.id === 'usr_maya';
    return isSpecialAddedMe && !isFollowingUser(u) && !dismissedUserIds.includes(u.id);
  });

  // 2. "Quick Add" Suggestions: Other creators who are not followed and not in "Added Me", and haven't been dismissed
  const quickAddUsers = otherUsers.filter(u => {
    const isAddedMe = u.id === 'usr_elena' || u.id === 'usr_maya';
    const showInQuickAdd = !isAddedMe || isFollowingUser(u); // if added back, it moves out of "Added Me"
    return !isFollowingUser(u) && showInQuickAdd && !dismissedUserIds.includes(u.id);
  });

  // Filter users based on searchQuery (Snapchat search matches username/handle or display name)
  const isSearchActive = searchQuery.trim().length > 0;
  const searchNormalized = searchQuery.toLowerCase().replace(/^@/, '');

  const matchedUsers = otherUsers.filter(u => {
    if (!isSearchActive) return false;
    return (
      u.name.toLowerCase().includes(searchNormalized) ||
      u.handle.toLowerCase().includes(searchNormalized)
    );
  });

  // Filter posts based on searchQuery (original post discovery search)
  const filteredPosts = posts.filter(p => {
    if (!isSearchActive) return true;
    return (
      p.content.toLowerCase().includes(searchNormalized) ||
      p.authorName.toLowerCase().includes(searchNormalized) ||
      p.tags.some(t => t.toLowerCase().includes(searchNormalized)) ||
      p.category.toLowerCase().includes(searchNormalized)
    );
  });

  const mediaPosts = posts.filter(p => !!p.mediaUrl);

  const handleAddFriend = (user: User) => {
    toggleFollowUser(user.id);
    const currentlyFollowing = isFollowingUser(user);
    if (!currentlyFollowing) {
      showToast(`Added @${user.handle} to friends!`, 'success');
    } else {
      showToast(`Removed @${user.handle} from friends`, 'info');
    }
  };

  const handleDismissUser = (userId: string) => {
    setDismissedUserIds(prev => [...prev, userId]);
    showToast('Suggestion removed', 'info');
  };

  // Specific badges or subtitles for Snapchat style list
  const getSubtextForUser = (user: User) => {
    if (user.id === 'usr_elena') return 'Added you from Search';
    if (user.id === 'usr_maya') return 'Added you back';
    if (user.id === 'usr_marcus') return 'In your Tech server';
    if (user.id === 'usr_gam_1') return 'In your Gaming server';
    if (user.id === 'usr_gam_2') return 'Mutual Friend';
    if (user.id === 'usr_news_1') return 'Recently Active';
    return 'Aces Creator';
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-20 md:pb-8">
      
      {/* Search Header Snapchat Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-zinc-950 via-yellow-950/10 to-zinc-950 border border-zinc-800 shadow-xl space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-zinc-100 font-serif-title">
            Add Friends on Aces Network
          </h2>
          <p className="text-xs text-zinc-400 max-w-xl">
            Search by real name or unique username handle to connect instantly with other creators and builders.
          </p>
        </div>

        <div className="relative w-full max-w-xl pt-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-yellow-400/80" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search username, handle, or name..."
            className="w-full pl-11 pr-10 py-3 rounded-full bg-zinc-900/90 border border-zinc-700/60 focus:border-yellow-400 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-yellow-400/30 shadow-inner transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Search Results Screen (Snapchat-style) */}
      {isSearchActive ? (
        <div className="space-y-6">
          
          {/* User matches list */}
          <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
            <h3 className="text-xs font-bold tracking-wider text-zinc-400 uppercase flex items-center justify-between">
              <span>Creators Matching "{searchQuery}"</span>
              <span className="text-[10px] bg-zinc-900 px-2 py-0.5 rounded text-zinc-500 font-medium">
                {matchedUsers.length} found
              </span>
            </h3>

            {matchedUsers.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-zinc-900 text-zinc-600 border border-zinc-800">
                  <X className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-zinc-300">No matching creators found</p>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                  Double check the handle spelling. E.g. search "elena", "viper", or "marcus".
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-900">
                {matchedUsers.map(user => {
                  const added = isFollowingUser(user);
                  return (
                    <div key={user.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-3">
                      <div 
                        onClick={() => {
                          setActiveProfileViewId(user.id);
                          setActiveTab('profile');
                        }}
                        className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                      >
                        <div className="relative">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            className={`w-12 h-12 rounded-full object-cover border-2 ${
                              added ? 'border-zinc-700' : 'border-yellow-400'
                            }`}
                          />
                          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-zinc-950 ${
                            user.status === 'online' ? 'bg-green-500' : 'bg-zinc-600'
                          }`} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-zinc-100 group-hover:text-yellow-400 transition-colors truncate">
                              {user.name}
                            </span>
                            {user.isVerified && <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0" />}
                          </div>
                          <p className="text-xs text-zinc-400 truncate">@{user.handle}</p>
                          <p className="text-[10px] text-zinc-500 truncate mt-0.5">{getSubtextForUser(user)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleAddFriend(user)}
                          className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                            added 
                              ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700' 
                              : 'bg-yellow-400 hover:bg-yellow-300 text-zinc-950 shadow-lg shadow-yellow-950/20'
                          }`}
                        >
                          {added ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Post Matching search results */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 font-display">
              <Compass className="w-4 h-4 text-yellow-400" />
              <span>Matching Posts & Aesthetics</span>
            </h3>
            {filteredPosts.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4">No matching posts found.</p>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
            )}
          </div>

        </div>
      ) : (
        // Standard View: Snapchat-style Default Friends Lists + Discover Content
        <div className="space-y-6">

          {/* 1. Added Me Section (Snapchat signature) */}
          {addedMeUsers.length > 0 && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-950/20 to-zinc-950 border border-yellow-500/20 shadow-xl space-y-3.5">
              <h3 className="text-xs font-extrabold tracking-wider text-yellow-400 uppercase flex items-center gap-2">
                <Smile className="w-4.5 h-4.5" />
                <span>Added Me</span>
                <span className="px-1.5 py-0.5 rounded bg-yellow-400/20 text-yellow-400 text-[9px] font-bold uppercase animate-pulse">
                  New Follower
                </span>
              </h3>

              <div className="divide-y divide-zinc-900/40">
                {addedMeUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-3">
                    <div 
                      onClick={() => {
                        setActiveProfileViewId(user.id);
                        setActiveTab('profile');
                      }}
                      className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                    >
                      <div className="relative">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-zinc-950" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-zinc-100 group-hover:text-yellow-400 transition-colors truncate">
                            {user.name}
                          </span>
                          <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0" />
                        </div>
                        <p className="text-xs text-zinc-400">@{user.handle}</p>
                        <p className="text-[10px] text-yellow-400 font-medium mt-0.5">
                          {getSubtextForUser(user)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleAddFriend(user)}
                        className="px-4 py-1.5 rounded-full bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-md shadow-yellow-900/20"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => handleDismissUser(user.id)}
                        className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        title="Ignore"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Quick Add Section (Snapchat signature suggestions list) */}
          {quickAddUsers.length > 0 && (
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800/80 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-2">
                  <Sparkle className="w-4 h-4 text-yellow-400" />
                  <span>Quick Add Suggestions</span>
                </h3>
                <span className="text-[10px] text-zinc-500">People you may know</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickAddUsers.slice(0, 6).map(user => {
                  const added = isFollowingUser(user);
                  return (
                    <div 
                      key={user.id} 
                      className="p-3 rounded-xl bg-zinc-900/40 hover:bg-zinc-900/60 border border-zinc-800/60 transition-colors flex items-center justify-between gap-3"
                    >
                      <div 
                        onClick={() => {
                          setActiveProfileViewId(user.id);
                          setActiveTab('profile');
                        }}
                        className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                      >
                        <img
                          src={user.avatar}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover border border-zinc-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-xs font-bold text-zinc-100 group-hover:text-yellow-400 transition-colors truncate">
                              {user.name}
                            </span>
                            {user.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-yellow-400 shrink-0" />}
                          </div>
                          <p className="text-[10px] text-zinc-400 truncate">@{user.handle}</p>
                          <p className="text-[9px] text-zinc-500 truncate mt-0.5">{getSubtextForUser(user)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleAddFriend(user)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                            added 
                              ? 'bg-zinc-800 text-zinc-400' 
                              : 'bg-yellow-400 hover:bg-yellow-300 text-zinc-950 shadow shadow-yellow-950/10'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3 font-extrabold" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleDismissUser(user.id)}
                          className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                          title="Dismiss suggestion"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Trending Topics Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 font-display">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Hot Pulse Tags</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {trendingTopics.map(topic => (
                <button
                  key={topic.id}
                  onClick={() => setSearchQuery(topic.tag)}
                  className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-yellow-400/40 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px] text-zinc-500">
                    <span>{topic.category}</span>
                    {topic.isHot && <span className="text-amber-400 font-bold">🔥</span>}
                  </div>
                  <p className="text-xs font-bold text-yellow-400 group-hover:text-yellow-300 transition-colors mt-1">
                    {topic.tag}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate mt-0.5">{topic.summary}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Multi-Column Bento Visual Grid for Media */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 font-display">
              <Grid className="w-4 h-4 text-indigo-400" />
              <span>Bento Media & Render Gallery</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {mediaPosts.map(post => (
                <div
                  key={post.id}
                  onClick={() => setSelectedMediaPost(post)}
                  className="relative aspect-square rounded-2xl overflow-hidden border border-zinc-800/80 bg-zinc-950 group cursor-pointer"
                >
                  <img
                    src={post.mediaUrl}
                    alt="Media"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={post.authorAvatar}
                        alt={post.authorName}
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover border border-white/20"
                      />
                      <span className="text-xs font-bold text-white truncate">{post.authorName}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-bold text-white">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 fill-current text-pink-500" />
                        {post.likesCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-purple-300" />
                        {post.commentsCount}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Media Detail Modal */}
      {selectedMediaPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <span className="text-xs font-bold text-purple-400 uppercase">Media Showcase</span>
              <button
                onClick={() => setSelectedMediaPost(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <PostCard post={selectedMediaPost} />
          </div>
        </div>
      )}

    </div>
  );
};
