import React from 'react';
import { useApp } from '../context/AppContext';
import { Flame, Sparkles, ShieldCheck, UserPlus, ArrowUpRight, Radio } from 'lucide-react';
import { EngagementTrendsChart } from './EngagementTrendsChart';

export const RightBar: React.FC = () => {
  const { 
    trendingTopics, users, currentUser, 
    toggleFollowUser, startDmWithUser, 
    setActiveTab, setSearchQuery, setIsProfileSwitcherOpen 
  } = useApp();

  const spotlightUsers = users.filter(u => u.id !== currentUser?.id).slice(0, 3);

  return (
    <aside className="hidden lg:flex flex-col w-80 shrink-0 p-4 space-y-6 border-l border-zinc-800/80 bg-zinc-950/40 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
      
      {/* 7-Day User Engagement Trends & Activity Spikes Visualization */}
      <EngagementTrendsChart />

      {/* Trending Topics Card */}
      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2 font-display">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Pulse Trending</span>
          </h3>
          <span className="text-[10px] text-purple-400 font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20">
            Realtime
          </span>
        </div>

        <div className="space-y-2.5 divide-y divide-zinc-800/60">
          {trendingTopics.map(topic => (
            <button
              key={topic.id}
              onClick={() => {
                setSearchQuery(topic.tag);
                setActiveTab('explore');
              }}
              className="w-full text-left pt-2.5 first:pt-0 group cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>{topic.category}</span>
                {topic.isHot && <span className="text-amber-400 font-bold">🔥 Hot</span>}
              </div>
              <p className="text-xs font-bold text-zinc-200 group-hover:text-purple-300 transition-colors flex items-center justify-between">
                <span>{topic.tag}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-purple-300 transition-colors" />
              </p>
              <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                {(topic.postCount / 1000).toFixed(1)}k posts
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* VIP Creator Spotlight Card */}
      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2 font-display">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>VIP Creator Spotlight</span>
          </h3>
        </div>

        <div className="space-y-3">
          {spotlightUsers.length === 0 ? (
            <div className="text-center py-2">
              <p className="text-xs text-zinc-400">No additional accounts registered yet.</p>
              <button
                onClick={() => setIsProfileSwitcherOpen(true)}
                className="mt-2 inline-flex items-center gap-1.5 text-xs text-purple-400 font-bold hover:text-purple-300 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create New Profile</span>
              </button>
            </div>
          ) : (
            spotlightUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-zinc-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-zinc-200 truncate">{user.name}</span>
                      {user.followersCount >= 1000 && <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                    </div>
                    <p className="text-[10px] text-zinc-400 truncate">@{user.handle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => startDmWithUser(user)}
                    className="px-2 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-medium transition-colors"
                  >
                    DM
                  </button>
                  <button
                    onClick={() => toggleFollowUser(user.id)}
                    className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-[11px] font-bold transition-all"
                  >
                    Follow
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Online Community Members Activity */}
      <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/60 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 font-display">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Community Live Atelier</span>
          </h3>
          <span className="text-[10px] text-zinc-500 font-mono">
            {users.length} Active
          </span>
        </div>

        <div className="space-y-2">
          {users.length === 0 ? (
            <p className="text-[11px] text-zinc-500 py-1">No other active members right now.</p>
          ) : (
            users.slice(0, 4).map(u => (
              <div key={u.id} className="flex items-center gap-2.5 text-xs">
                <div className="relative shrink-0">
                  <img
                    src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                    alt={u.name}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-zinc-950" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-zinc-300 truncate">{u.name}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{u.statusMessage || u.title || `@${u.handle}`}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </aside>
  );
};
