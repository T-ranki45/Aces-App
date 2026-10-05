import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Post, User } from '../types';
import { PostCard } from './PostCard';
import { 
  Search, Compass, Flame, Sparkles, ShieldCheck, 
  Grid, UserPlus, Heart, MessageSquare, X, 
  UserCheck, Smile, Users, Plus, Image as ImageIcon, Check
} from 'lucide-react';

export const ExploreView: React.FC = () => {
  const { 
    posts, users, currentUser, 
    trendingTopics, searchQuery, setSearchQuery, 
    toggleFollowUser, setActiveProfileViewId, setActiveTab,
    showToast, isFollowingUser: checkIsFollowing,
    follows
  } = useApp();

  const [selectedMediaPost, setSelectedMediaPost] = useState<Post | null>(null);
  const [dismissedUserIds, setDismissedUserIds] = useState<string[]>([]);

  // Calculate follow status from state
  const isFollowingUser = (user: User) => {
    return checkIsFollowing(user.id);
  };

  const otherUsers = users.filter(u => u.id !== currentUser?.id);

  // 1. "Added Me": Users who follow current user, but current user hasn't followed back yet
  const addedMeUsers = otherUsers.filter(u => {
    const followsCurrent = follows.some(f => f.followerId === u.id && f.followingId === currentUser?.id);
    return followsCurrent && !isFollowingUser(u) && !dismissedUserIds.includes(u.id);
  });

  // 2. "Quick Add" Suggestions: Other members not followed yet, not in "Added Me", and not dismissed
  const quickAddUsers = otherUsers.filter(u => {
    const isAddedMe = follows.some(f => f.followerId === u.id && f.followingId === currentUser?.id);
    return !isFollowingUser(u) && !isAddedMe && !dismissedUserIds.includes(u.id);
  });

  const isSearchActive = searchQuery.trim().length > 0;
  const searchNormalized = searchQuery.toLowerCase().replace(/^@/, '');

  const matchedUsers = otherUsers.filter(u => {
    if (!isSearchActive) return false;
    return (
      u.name.toLowerCase().includes(searchNormalized) ||
      u.handle.toLowerCase().includes(searchNormalized)
    );
  });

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
      showToast(`Added @${user.handle} to your network!`, 'success');
    } else {
      showToast(`Removed @${user.handle} from network`, 'info');
    }
  };

  const handleDismissUser = (userId: string) => {
    setDismissedUserIds(prev => [...prev, userId]);
    showToast('Suggestion dismissed', 'info');
  };

  const getSubtextForUser = (user: User) => {
    if (user.title && user.title !== 'Creator') return user.title;
    if (user.preference) return `${user.preference} Member`;
    return 'ACES Member';
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 sm:space-y-6 pb-24 md:pb-8">
      
      {/* Compact Discovery & Search Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h1 className="text-lg sm:text-xl font-black text-zinc-100 font-display flex items-center gap-2">
              <Compass className="w-5 h-5 text-purple-400" />
              <span>Explore ACES Network</span>
            </h1>
            <p className="text-xs text-zinc-400">
              Discover creators, trending tags, and media across all community hubs.
            </p>
          </div>
        </div>

        {/* Search Bar Input */}
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search creators, @handle, keywords, #tags..."
            className="w-full pl-10 pr-10 py-2.5 rounded-full bg-zinc-950 border border-zinc-800/80 focus:border-purple-500 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-500/30 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Trending Tags Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none text-xs">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 shrink-0">
            Trending:
          </span>
          {trendingTopics.map(t => (
            <button
              key={t.id}
              onClick={() => setSearchQuery(t.tag)}
              className="px-2.5 py-1 rounded-full bg-zinc-950/80 hover:bg-purple-950/40 border border-zinc-800 hover:border-purple-500/40 text-[11px] font-semibold text-purple-300 transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              {t.tag}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Search Results Screen */}
      {isSearchActive ? (
        <div className="space-y-4 sm:space-y-6">
          
          {/* Creator matches list */}
          <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <h2 className="text-xs font-bold tracking-wider text-zinc-400 uppercase flex items-center justify-between">
              <span>Creators Matching "{searchQuery}"</span>
              <span className="text-[10px] bg-zinc-950 px-2 py-0.5 rounded text-zinc-400 font-mono">
                {matchedUsers.length} found
              </span>
            </h2>

            {matchedUsers.length === 0 ? (
              <div className="py-6 text-center space-y-1.5 text-zinc-500">
                <p className="text-xs font-semibold text-zinc-400">No creators found matching "{searchQuery}"</p>
                <p className="text-[11px]">Check the spelling or try searching for tags or keywords.</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/60">
                {matchedUsers.map(user => {
                  const added = isFollowingUser(user);
                  return (
                    <div key={user.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 gap-3">
                      <div 
                        onClick={() => {
                          setActiveProfileViewId(user.id);
                          setActiveTab('profile');
                        }}
                        className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-zinc-700 group-hover:border-purple-400 transition-colors"
                          />
                          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-zinc-950 ${
                            user.status === 'online' ? 'bg-emerald-500' : 'bg-zinc-600'
                          }`} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-bold text-zinc-100 group-hover:text-purple-300 transition-colors truncate">
                              {user.name}
                            </span>
                            {user.followersCount >= 1000 && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                          </div>
                          <p className="text-xs text-zinc-400 truncate">@{user.handle}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{getSubtextForUser(user)}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddFriend(user)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                          added 
                            ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' 
                            : 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm shadow-purple-900/30'
                        }`}
                      >
                        {added ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-purple-300" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Matching Posts */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold tracking-wider text-zinc-400 uppercase">
              Posts matching "{searchQuery}"
            </h2>
            {filteredPosts.length === 0 ? (
              <div className="text-center py-6 px-4 bg-zinc-900/40 rounded-2xl border border-zinc-800/60 text-xs text-zinc-500">
                No posts found matching "{searchQuery}".
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPosts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Standard View: Added Me + Quick Add Suggestions + Trending & Media Gallery */
        <div className="space-y-4 sm:space-y-6">

          {/* 1. Added Me Section */}
          {addedMeUsers.length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-purple-950/20 to-zinc-900/70 border border-purple-500/30 shadow-sm space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-purple-300 uppercase flex items-center gap-2">
                <Smile className="w-4 h-4 text-purple-400" />
                <span>Follow Requests & Connections</span>
                <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold uppercase">
                  {addedMeUsers.length} New
                </span>
              </h2>

              <div className="divide-y divide-zinc-800/60">
                {addedMeUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 gap-3">
                    <div 
                      onClick={() => {
                        setActiveProfileViewId(user.id);
                        setActiveTab('profile');
                      }}
                      className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-purple-400"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-zinc-950" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-bold text-zinc-100 group-hover:text-purple-300 transition-colors truncate">
                            {user.name}
                          </span>
                          {user.followersCount >= 1000 && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                        </div>
                        <p className="text-xs text-zinc-400 truncate">@{user.handle}</p>
                        <p className="text-[10px] text-purple-400 font-medium truncate">
                          {getSubtextForUser(user)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleAddFriend(user)}
                        className="px-3.5 py-1.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Follow Back</span>
                      </button>
                      <button
                        onClick={() => handleDismissUser(user.id)}
                        className="p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        title="Dismiss"
                        aria-label="Dismiss"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Quick Add Suggestions */}
          {quickAddUsers.length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold tracking-wider text-zinc-300 uppercase flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Suggested Creators</span>
                </h2>
                <span className="text-[10px] text-zinc-500">People to connect with</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {quickAddUsers.slice(0, 6).map(user => {
                  const added = isFollowingUser(user);
                  return (
                    <div 
                      key={user.id} 
                      className="p-3 rounded-xl bg-zinc-950/70 hover:bg-zinc-950 border border-zinc-800/70 transition-colors flex items-center justify-between gap-2.5"
                    >
                      <div 
                        onClick={() => {
                          setActiveProfileViewId(user.id);
                          setActiveTab('profile');
                        }}
                        className="flex items-center gap-2.5 cursor-pointer group min-w-0 flex-1"
                      >
                        <img
                          src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-zinc-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-xs font-bold text-zinc-200 group-hover:text-purple-300 transition-colors truncate">
                              {user.name}
                            </span>
                            {user.followersCount >= 1000 && <ShieldCheck className="w-3 h-3 text-purple-400 shrink-0" />}
                          </div>
                          <p className="text-[11px] text-zinc-400 truncate">@{user.handle}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{getSubtextForUser(user)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleAddFriend(user)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                            added 
                              ? 'bg-zinc-800 text-zinc-400' 
                              : 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-3 h-3 text-purple-300" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>Follow</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleDismissUser(user.id)}
                          className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                          title="Dismiss"
                          aria-label="Dismiss"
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

          {/* 3. Trending Topics */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold tracking-wider text-zinc-300 uppercase flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Trending Hubs & Discussions</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {trendingTopics.map(topic => (
                <button
                  key={topic.id}
                  onClick={() => setSearchQuery(topic.tag)}
                  className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-purple-500/40 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px] text-zinc-500">
                    <span>{topic.category}</span>
                    {topic.isHot && <span className="text-amber-400 font-bold">🔥 Hot</span>}
                  </div>
                  <p className="text-xs font-bold text-purple-300 group-hover:text-purple-200 transition-colors mt-1 truncate">
                    {topic.tag}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate mt-0.5">{topic.summary}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Media & Gallery Grid */}
          {mediaPosts.length > 0 && (
            <div className="space-y-3 pt-1">
              <h2 className="text-xs font-bold tracking-wider text-zinc-300 uppercase flex items-center gap-2">
                <Grid className="w-4 h-4 text-indigo-400" />
                <span>Media & Visual Gallery</span>
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
                {mediaPosts.map(post => (
                  <div
                    key={post.id}
                    onClick={() => setSelectedMediaPost(post)}
                    className="relative aspect-square rounded-xl overflow-hidden border border-zinc-800/80 bg-zinc-950 group cursor-pointer"
                  >
                    <img
                      src={post.mediaUrl}
                      alt="Media"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    
                    {/* Dark gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-between">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={post.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                          alt={post.authorName}
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 rounded-full object-cover border border-white/20"
                        />
                        <span className="text-[11px] font-bold text-white truncate">{post.authorName}</span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-bold text-white">
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3 fill-current text-pink-500" />
                          {post.likesCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-purple-300" />
                          {post.commentsCount}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Media Detail Lightbox Modal */}
      {selectedMediaPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl">
          <div className="relative w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden p-3 sm:p-4 shadow-2xl space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <span className="text-xs font-bold text-purple-400 uppercase">Media Preview</span>
              <button
                onClick={() => setSelectedMediaPost(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                title="Close"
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
