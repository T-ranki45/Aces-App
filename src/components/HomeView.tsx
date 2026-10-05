import React from 'react';
import { useApp } from '../context/AppContext';
import { StoryTray } from './StoryTray';
import { PostCard } from './PostCard';
import { Sparkles, Image, BarChart2, Code, SlidersHorizontal, Plus } from 'lucide-react';

export const HomeView: React.FC = () => {
  const { 
    posts, 
    currentUser, 
    feedFilter, setFeedFilter, 
    setIsPostComposerOpen,
    users,
    isFollowingUser
  } = useApp();

  // Filter posts based on feedFilter
  const filteredPosts = posts.filter(post => {
    if (feedFilter === 'vip') {
      const author = users.find(u => u.id === post.authorId);
      const isVip = author ? author.isVip : post.authorIsVip;
      const isVerified = author ? author.isVerified : post.authorIsVerified;
      return isVip && isVerified;
    }
    if (feedFilter === 'media') return !!post.mediaUrl || !!post.codeSnippet || !!post.pollOptions;
    if (feedFilter === 'following') return isFollowingUser(post.authorId);
    return true;
  });

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3 sm:space-y-4 pb-24 md:pb-8">
      
      {/* Top Story Highlights Tray */}
      <StoryTray />

      {/* Instant Post Composer Quick Trigger Bar */}
      <div 
        onClick={() => setIsPostComposerOpen(true)}
        className="w-full bg-zinc-900/70 border border-zinc-800/80 hover:border-purple-500/40 rounded-2xl p-3 sm:p-4 shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-2.5 sm:gap-3">
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
            alt={currentUser?.name}
            referrerPolicy="no-referrer"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-zinc-700 group-hover:border-purple-400 transition-colors shrink-0"
          />
          <div className="flex-1 py-2 px-3.5 rounded-full bg-zinc-950 border border-zinc-800/80 text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors truncate">
            What's on your mind, {currentUser?.name ? currentUser.name.split(' ')[0] : 'Creator'}?
          </div>
          <button
            type="button"
            className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-purple-600/20 text-purple-300 font-bold text-xs group-hover:bg-purple-600 group-hover:text-white transition-all shrink-0"
          >
            Post
          </button>
        </div>

        <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-zinc-800/50 text-xs text-zinc-400">
          <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
              <Image className="w-3.5 h-3.5 text-purple-400" />
              <span>Photo</span>
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
              <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Poll</span>
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
              <Code className="w-3.5 h-3.5 text-emerald-400" />
              <span>Code Script</span>
            </span>
          </div>

          <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">
            Public feed
          </span>
        </div>
      </div>

      {/* Feed Filters Segmented Controls Bar */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none w-full sm:w-auto">
          <button
            onClick={() => setFeedFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              feedFilter === 'all' 
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All Feed
          </button>

          <button
            onClick={() => setFeedFilter('vip')}
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              feedFilter === 'vip' 
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-3 h-3 text-purple-300" />
            <span>VIP Creators</span>
          </button>

          <button
            onClick={() => setFeedFilter('media')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              feedFilter === 'media' 
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Media & Code
          </button>

          <button
            onClick={() => setFeedFilter('following')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              feedFilter === 'following' 
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Following
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1 text-[11px] text-zinc-500 font-mono shrink-0 ml-2">
          <span>{filteredPosts.length} posts</span>
        </div>
      </div>

      {/* Main Post Stream List */}
      <div className="space-y-3 sm:space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12 px-6 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
            <div className="w-10 h-10 mx-auto rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-zinc-200 font-display">No Posts to Display</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              {feedFilter === 'following' 
                ? 'You are not following any creators with posts yet. Discover and follow creators in Explore!'
                : feedFilter === 'vip'
                ? 'No posts from VIP creators yet.'
                : 'Share your thoughts, code, or photos to publish the first post on ACES.'}
            </p>
            <button
              onClick={() => setIsPostComposerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md shadow-purple-900/40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Post</span>
            </button>
          </div>
        ) : (
          filteredPosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>

    </div>
  );
};
