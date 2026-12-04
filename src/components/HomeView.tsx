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

  const communityExperience = {
    'Gaming': { eyebrow: 'THE ARENA · GAMING NETWORK', title: 'Enter the arena.', subtitle: 'Find your squad. Share the wins. Talk strategy.' },
    'Developers': { eyebrow: 'THE LAB · DEVELOPER NETWORK', title: 'Ideas become reality.', subtitle: 'Build in public, exchange knowledge and ship together.' },
    'Crypto': { eyebrow: 'THE CHAIN · WEB3 NETWORK', title: 'Follow the signal.', subtitle: 'Explore digital culture, markets and the future of Web3.' },
    'Novels & Study': { eyebrow: 'THE LIBRARY · READING ROOM', title: 'A world between pages.', subtitle: 'Discover stories, share notes and learn with your people.' },
    'Latest News': { eyebrow: 'THE PRESS · LIVE NEWSROOM', title: 'Stay ahead of the story.', subtitle: 'Catch important updates and discuss what is happening now.' }
  }[currentUser?.preference || 'Gaming'] || {
    eyebrow: 'THE ARENA · GAMING NETWORK', title: 'Enter the arena.', subtitle: 'Find your squad. Share the wins. Talk strategy.'
  };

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

  const filters = [
    { id: 'all' as const, label: 'For you' },
    { id: 'following' as const, label: 'Following' },
    { id: 'media' as const, label: 'Media & code' },
    { id: 'vip' as const, label: 'VIP creators' }
  ];

  return (
    <div className="aces-feed mx-auto w-full max-w-xl space-y-5 pb-8 sm:space-y-6">
      <section className="aces-feed-heading flex items-end justify-between gap-3 rounded-3xl border border-white/[0.06] bg-gradient-to-br from-white/[0.035] to-transparent px-4 py-4 pt-4 shadow-lg shadow-black/10 sm:px-5 sm:py-5">
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--community-accent)" }}>
            <Sparkles className="h-3.5 w-3.5" /> {communityExperience.eyebrow}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{communityExperience.title}</h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">{communityExperience.subtitle}</p>
        </div>
        <div className="mb-1 hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-[11px] font-medium text-zinc-400 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live community
        </div>
      </section>

      <div className="aces-stories-shell overflow-hidden rounded-3xl border border-white/[0.07] bg-zinc-900/55 p-3 shadow-lg shadow-black/10 sm:p-4">
        <StoryTray />
      </div>

      <section
        aria-label="Create a post"
        role="button"
        tabIndex={0}
        onClick={() => setIsPostComposerOpen(true)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsPostComposerOpen(true);
          }
        }}
        className="aces-composer group cursor-pointer rounded-3xl border border-purple-300/15 bg-gradient-to-br from-purple-950/35 via-zinc-900 to-zinc-900 p-4 shadow-xl shadow-black/20 transition-colors hover:border-purple-300/30 sm:p-5"
      >
        <div className="flex items-center gap-3">
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
            alt=""
            referrerPolicy="no-referrer"
            className="h-11 w-11 shrink-0 rounded-full border-2 border-purple-400/40 object-cover shadow-md shadow-purple-950/30"
          />
          <div className="min-w-0 flex-1 rounded-2xl border border-white/[0.06] bg-black/25 px-4 py-3 text-sm text-zinc-400 transition-colors group-hover:text-zinc-200">
            What’s on your mind{currentUser?.name ? `, ${currentUser.name.split(' ')[0]}` : ''}?
          </div>
          <button
            type="button"
            aria-label="Create post"
            onClick={event => { event.stopPropagation(); setIsPostComposerOpen(true); }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-950/40 transition-transform active:scale-95"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3 text-[11px] font-semibold text-zinc-400 sm:gap-3 sm:text-xs">
          <span className="flex min-h-9 items-center gap-1.5 rounded-full px-2.5 transition-colors group-hover:bg-white/[0.04]"><Image className="h-4 w-4 text-purple-300" /> Photo</span>
          <span className="flex min-h-9 items-center gap-1.5 rounded-full px-2.5 transition-colors group-hover:bg-white/[0.04]"><BarChart2 className="h-4 w-4 text-indigo-300" /> Poll</span>
          <span className="flex min-h-9 items-center gap-1.5 rounded-full px-2.5 transition-colors group-hover:bg-white/[0.04]"><Code className="h-4 w-4 text-emerald-300" /> Code</span>
          <span className="ml-auto hidden items-center gap-1.5 text-[10px] font-medium text-zinc-500 sm:flex"><SlidersHorizontal className="h-3.5 w-3.5" /> Public feed</span>
        </div>
      </section>

      <section aria-label="Feed filters" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-zinc-100">Latest posts</h2>
          <span className="text-[11px] text-zinc-500">{filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Choose feed">
          {filters.map(filter => {
            const active = feedFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFeedFilter(filter.id)}
                className={`min-h-10 shrink-0 rounded-full px-4 text-xs font-bold transition-all active:scale-95 ${active
                  ? 'border border-purple-400/30 bg-purple-500/15 text-purple-200 shadow-sm shadow-purple-950/30'
                  : 'border border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-700/80 bg-zinc-900/40 px-6 py-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/20 bg-purple-500/10 text-purple-300"><Sparkles className="h-5 w-5" /></div>
            <h3 className="text-sm font-bold text-zinc-100">Nothing in this feed yet</h3>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
              {feedFilter === 'following'
                ? 'Follow creators in Explore to see their posts here.'
                : feedFilter === 'vip'
                ? 'There are no VIP creator posts right now.'
                : 'Start the conversation with a photo, poll, or a thought.'}
            </p>
            <button
              type="button"
              onClick={() => setIsPostComposerOpen(true)}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-purple-600 px-5 text-xs font-bold text-white shadow-lg shadow-purple-950/30 transition-colors hover:bg-purple-500 active:scale-95"
            ><Plus className="h-4 w-4" /> Create a post</button>
          </div>
        ) : filteredPosts.map(post => <PostCard key={post.id} post={post} />)}
      </div>
    </div>
  );
};
