import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Sparkles } from 'lucide-react';

export const StoryTray: React.FC = () => {
  const { stories, currentUser, setActiveStoryIndex, addStory } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = loadEvent => {
      if (loadEvent.target?.result) {
        addStory(loadEvent.target.result as string, 'New story highlight');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80';

  return (
    <section className="w-full" aria-label="Stories and highlights">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
          <Sparkles className="h-3.5 w-3.5 text-purple-300" /> Stories
        </h2>
        <span className="text-[10px] text-zinc-500">Highlights · 24h</span>
      </div>

      <div className="flex snap-x gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex min-w-[4.5rem] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl p-1 text-center transition-colors hover:bg-white/[0.04] active:scale-95"
          aria-label="Add to your story"
        >
          <span className="relative block h-[4.25rem] w-[4.25rem] rounded-full border border-dashed border-purple-300/60 p-1">
            <img
              src={currentUser?.avatar || fallbackAvatar}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-cover opacity-80"
            />
            <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-zinc-950 bg-purple-500 text-white shadow-lg shadow-purple-950/50">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </span>
          <span className="max-w-[4.75rem] truncate text-[10px] font-semibold text-zinc-300">Your story</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
          aria-label="Choose a story image"
        />

        {stories.map((story, index) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveStoryIndex(index)}
            className="flex min-w-[4.5rem] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl p-1 text-center transition-colors hover:bg-white/[0.04] active:scale-95"
            aria-label={`View ${story.userName}'s story`}
          >
            <span className={`block h-[4.25rem] w-[4.25rem] rounded-full p-[2px] ${story.isUnread
              ? 'bg-gradient-to-tr from-purple-400 via-pink-400 to-indigo-300 shadow-lg shadow-purple-950/40'
              : 'bg-zinc-700'
            }`}>
              <img
                src={story.userAvatar || fallbackAvatar}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full border-2 border-zinc-950 object-cover"
              />
            </span>
            <span className="max-w-[4.75rem] truncate text-[10px] font-medium text-zinc-300">@{story.userHandle}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
