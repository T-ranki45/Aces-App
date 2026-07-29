import React from 'react';
import { useApp } from '../context/AppContext';
import { StoryTray } from './StoryTray';
import { PostCard } from './PostCard';
import { Sparkles, Image, BarChart2, Code, SlidersHorizontal } from 'lucide-react';

export const HomeView: React.FC = () => {
  const { 
    posts, 
    currentUser, 
    feedFilter, setFeedFilter, 
    setIsPostComposerOpen,
    users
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
    if (feedFilter === 'following') return post.authorId !== currentUser?.id; // mock following condition
    return true;
  });

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 pb-20 md:pb-8">
      
      {/* Top Story Tray */}
      <StoryTray />

      {/* Instant Post Composer Quick Trigger Card */}
      <div 
        onClick={() => setIsPostComposerOpen(true)}
        className="w-full bg-zinc-900/60 border border-zinc-800/80 hover:border-purple-500/40 rounded-2xl p-4 shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          <img
            src={currentUser?.avatar}
            alt={currentUser?.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border border-zinc-700 group-hover:border-purple-400 transition-colors shrink-0"
          />
          <div className="flex-1 py-2 px-4 rounded-full bg-zinc-950 border border-zinc-800/80 text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors">
            What's on your pulse, {currentUser?.name ? currentUser.name.split(' ')[0] : 'Creator'}?
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-800/60 text-xs text-zinc-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
              <Image className="w-4 h-4 text-purple-400" />
              <span>Media</span>
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
              <BarChart2 className="w-4 h-4 text-indigo-400" />
              <span>Poll</span>
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
              <Code className="w-4 h-4 text-emerald-400" />
              <span>Code</span>
            </span>
          </div>

          <span className="px-3 py-1 rounded-full bg-purple-600/20 text-purple-300 font-semibold text-[11px] group-hover:bg-purple-600 group-hover:text-white transition-all">
            Publish
          </span>
        </div>
      </div>

      {/* Feed Filters Bar */}
      <div className="flex items-center justify-between px-1 py-1">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setFeedFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              feedFilter === 'all' 
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All Pulse
          </button>

          <button
            onClick={() => setFeedFilter('vip')}
            className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              feedFilter === 'vip' 
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>VIP Creators</span>
          </button>

          <button
            onClick={() => setFeedFilter('media')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              feedFilter === 'media' 
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Media & Shaders
          </button>

          <button
            onClick={() => setFeedFilter('following')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              feedFilter === 'following' 
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Following
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1 text-xs text-zinc-500 font-mono">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{filteredPosts.length} posts</span>
        </div>
      </div>

      {/* Main Post Stream List */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 px-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-100 font-display">Your Pulse Feed is Ready</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Welcome! You are starting completely fresh with zero demo clutter. Share your thoughts, code, or media above to publish your first post.
            </p>
            <button
              onClick={() => setIsPostComposerOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-lg shadow-purple-900/40 cursor-pointer"
            >
              <span>Create First Post</span>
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
