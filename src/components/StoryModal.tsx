import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, ChevronLeft, ChevronRight, Heart, Send, ShieldCheck, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const StoryModal: React.FC = () => {
  const { stories, activeStoryIndex, setActiveStoryIndex, sendDirectMessage, dmThreads, startDmWithUser, users, showToast } = useApp();
  const [replyText, setReplyText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  if (activeStoryIndex === null || !stories[activeStoryIndex]) return null;

  const currentStory = stories[activeStoryIndex];

  // Auto-advance timer
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          if (activeStoryIndex < stories.length - 1) {
            setActiveStoryIndex(activeStoryIndex + 1);
            return 0;
          } else {
            setActiveStoryIndex(null);
            return 100;
          }
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryIndex, stories.length, isPaused, setActiveStoryIndex]);

  // Reset state when story index changes
  useEffect(() => {
    setProgress(0);
    setIsLiked(false);
    setReplyText('');
  }, [activeStoryIndex]);

  const handleNext = () => {
    if (activeStoryIndex < stories.length - 1) {
      setActiveStoryIndex(activeStoryIndex + 1);
    } else {
      setActiveStoryIndex(null);
    }
  };

  const handlePrev = () => {
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(activeStoryIndex - 1);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    // Find author user
    const authorUser = users.find(u => u.id === currentStory.userId);
    if (authorUser) {
      startDmWithUser(authorUser);
      let thread = dmThreads.find(t => t.participant.id === authorUser.id);
      if (thread) {
        sendDirectMessage(thread.id, `Replied to story: "${replyText}"`);
      }
    }
    showToast(`Reply sent to @${currentStory.userHandle}`, 'purple');
    setReplyText('');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-0 sm:p-4">
        
        {/* Close Button */}
        <button
          onClick={() => setActiveStoryIndex(null)}
          className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-zinc-900/80 text-zinc-300 hover:text-white border border-zinc-700 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-md h-full sm:h-[820px] bg-zinc-950 sm:rounded-3xl border border-zinc-800/80 overflow-hidden flex flex-col justify-between shadow-2xl"
          onMouseDown={() => setIsPaused(true)}
          onMouseUp={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          {/* Top Progress Bars */}
          <div className="absolute top-0 inset-x-0 z-20 p-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex flex-col gap-2">
            <div className="flex gap-1.5 w-full">
              {stories.map((s, idx) => (
                <div key={s.id} className="h-1 flex-1 bg-zinc-700/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-100 ease-linear"
                    style={{
                      width:
                        idx < activeStoryIndex
                          ? '100%'
                          : idx === activeStoryIndex
                          ? `${progress}%`
                          : '0%'
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Author Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={currentStory.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                  alt={currentStory.userName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-white/20"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-white">{currentStory.userName}</span>
                    {currentStory.userIsVerified && <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />}
                  </div>
                  <span className="text-[10px] text-zinc-300">{currentStory.timestamp}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-zinc-300 text-xs font-mono bg-black/40 px-2.5 py-1 rounded-full border border-white/10">
                <Eye className="w-3.5 h-3.5" />
                <span>{currentStory.viewsCount}</span>
              </div>
            </div>
          </div>

          {/* Story Background Image */}
          <div className="relative flex-1 w-full h-full bg-zinc-900">
            <img
              src={currentStory.mediaUrl}
              alt={currentStory.caption}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            
            {/* Caption Overlay */}
            {currentStory.caption && (
              <div className="absolute bottom-20 inset-x-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                <p className="text-sm font-medium text-white drop-shadow">
                  {currentStory.caption}
                </p>
              </div>
            )}
          </div>

          {/* Navigation Click Controls */}
          <button
            onClick={handlePrev}
            disabled={activeStoryIndex === 0}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors disabled:opacity-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Bottom Reply Input & Like */}
          <div className="p-3.5 bg-black/90 border-t border-zinc-800 flex items-center gap-2 z-20">
            <form onSubmit={handleSendReply} className="flex-1 flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${currentStory.userName}...`}
                className="w-full px-4 py-2 rounded-full bg-zinc-900 border border-zinc-700 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="p-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <button
              onClick={() => setIsLiked(!isLiked)}
              className={`p-2.5 rounded-full transition-colors ${
                isLiked ? 'text-pink-500 bg-pink-500/10' : 'text-zinc-400 hover:text-white bg-zinc-900'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
