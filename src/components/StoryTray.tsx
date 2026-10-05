import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Sparkles } from 'lucide-react';

export const StoryTray: React.FC = () => {
  const { stories, currentUser, setActiveStoryIndex, addStory } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          addStory(evt.target.result as string, 'New story highlight');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 shadow-sm overflow-hidden mb-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-display flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>Pulse Stories & Highlights</span>
        </h2>
        <span className="text-[10px] text-zinc-500 font-mono">24h Highlights</span>
      </div>

      <div className="flex items-center gap-3.5 overflow-x-auto pb-1 scrollbar-none">
        
        {/* Create Story Button */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <div className="relative w-16 h-16 rounded-full p-0.5 border-2 border-dashed border-purple-500/50 group-hover:border-purple-400 transition-colors flex items-center justify-center bg-zinc-950">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
              alt={currentUser?.name}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover opacity-70 group-hover:opacity-90 transition-opacity"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
              <span className="p-1 rounded-full bg-purple-600 text-white shadow-md group-hover:scale-110 transition-transform">
                <Plus className="w-4 h-4" />
              </span>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-zinc-300 truncate max-w-[70px]">
            Your Story
          </span>
        </div>

        {/* Existing Story List */}
        {stories.map((story, index) => (
          <div
            key={story.id}
            onClick={() => setActiveStoryIndex(index)}
            className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
          >
            <div className={`relative w-16 h-16 rounded-full p-0.5 ${
              story.isUnread 
                ? 'bg-gradient-to-tr from-purple-500 via-pink-500 to-indigo-400 glow-purple animate-pulse' 
                : 'bg-zinc-800'
            }`}>
              <img
                src={story.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                alt={story.userName}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover border-2 border-zinc-950 group-hover:scale-105 transition-transform"
              />
            </div>
            <span className="text-[11px] font-medium text-zinc-300 truncate max-w-[72px] group-hover:text-purple-300 transition-colors">
              @{story.userHandle}
            </span>
          </div>
        ))}

      </div>
    </div>
  );
};
