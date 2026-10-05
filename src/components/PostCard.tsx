import React, { useState } from 'react';
import { Post } from '../types';
import { useApp } from '../context/AppContext';
import { 
  Heart, MessageSquare, Bookmark, Share2, ShieldCheck, 
  Sparkles, MoreHorizontal, Send, Copy, Check, BarChart2, Code, Crown 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { 
    currentUser, 
    toggleLikePost, 
    toggleBookmarkPost, 
    addCommentToPost, 
    toggleLikeComment, 
    votePollOption, 
    deletePost,
    showToast,
    setActiveProfileViewId,
    setActiveTab,
    startDmWithUser,
    users
  } = useApp();

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleAuthorClick = () => {
    setActiveProfileViewId(post.authorId);
    setActiveTab('profile');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Post link copied to clipboard!', 'purple');
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    showToast('Code snippet copied to clipboard', 'info');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addCommentToPost(post.id, commentText);
    setCommentText('');
  };

  const postAuthorUser = users.find(u => u.id === post.authorId);
  const isAuthorVip = postAuthorUser ? postAuthorUser.isVip : post.authorIsVip;
  const isAuthorVerified = postAuthorUser ? postAuthorUser.isVerified : post.authorIsVerified;

  return (
    <article className="w-full bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/80 rounded-2xl p-4 sm:p-5 shadow-sm transition-all mb-4">
      
      {/* Post Author Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={handleAuthorClick}>
          <div className="relative shrink-0">
            <img
              src={post.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
              alt={post.authorName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-zinc-700 group-hover:border-purple-400 transition-colors"
            />
            {isAuthorVip && isAuthorVerified && (
              <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-cyan-400 text-zinc-950 shadow">
                <Sparkles className="w-2.5 h-2.5" />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-sm text-zinc-100 group-hover:text-purple-300 transition-colors">
                {post.authorName}
              </span>
              {isAuthorVip && isAuthorVerified && (
                <>
                  <span 
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-cyan-400 text-zinc-950 shadow-sm shrink-0" 
                    title="TikTok-Style Verified Creator (1K+ Followers)"
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[9px] font-black rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 uppercase tracking-wider">
                    <Crown className="w-2.5 h-2.5 text-zinc-950" />
                    VIP
                  </span>
                </>
              )}
              {postAuthorUser?.preference && postAuthorUser.preferenceEnabled !== false && (
                <span className={`px-1.5 py-0.2 text-[9px] font-extrabold rounded border ${
                  postAuthorUser.preference === 'Gaming'
                    ? 'bg-red-500/15 text-red-400 border-red-500/30'
                    : postAuthorUser.preference === 'Developers'
                    ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                    : postAuthorUser.preference === 'Crypto'
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : postAuthorUser.preference === 'Novels & Study'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                }`}>
                  {postAuthorUser.preference === 'Gaming' ? '🎮 Gaming' : postAuthorUser.preference === 'Developers' ? '💻 Dev' : postAuthorUser.preference === 'Crypto' ? '🪙 Crypto' : postAuthorUser.preference === 'Novels & Study' ? '📖 Study' : '📰 News'}
                </span>
              )}
              <span className="text-xs text-zinc-500">@{post.authorHandle}</span>
              <span className="text-xs text-zinc-600">• {post.timestamp}</span>
            </div>
            <p className="text-[11px] text-zinc-400 truncate">{post.authorTitle}</p>
          </div>
        </div>

        {/* Options Menu */}
        <div className="relative shrink-0">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-8 z-30 w-44 bg-zinc-900 border border-zinc-700/80 rounded-xl shadow-xl p-1 text-xs">
              {postAuthorUser && postAuthorUser.id !== currentUser?.id && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    startDmWithUser(postAuthorUser);
                  }}
                  className="w-full text-left px-3 py-2 text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  Message Author
                </button>
              )}
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  handleShare();
                }}
                className="w-full text-left px-3 py-2 text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors"
              >
                Copy Link
              </button>
              {post.authorId === currentUser?.id && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    deletePost(post.id);
                  }}
                  className="w-full text-left px-3 py-2 text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors font-semibold"
                >
                  Delete Post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Content Text */}
      <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line mb-3">
        {post.content}
      </p>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.map((tag, i) => (
            <span
              key={i}
              className="px-2.5 py-0.5 rounded-full bg-purple-950/30 text-purple-300 text-xs font-medium border border-purple-800/40 hover:border-purple-600 transition-colors cursor-pointer"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Media Content Area */}
      {/* 1. Image Media */}
      {post.mediaUrl && post.mediaType === 'image' && (
        <div className="relative rounded-xl overflow-hidden border border-zinc-800/80 bg-zinc-950 mb-3 group">
          <img
            src={post.mediaUrl}
            alt="Post Attachment"
            referrerPolicy="no-referrer"
            className="w-full max-h-[500px] object-cover group-hover:scale-[1.01] transition-transform duration-300"
          />
        </div>
      )}

      {/* 2. Code Snippet */}
      {post.codeSnippet && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden mb-3 font-mono text-xs">
          <div className="flex items-center justify-between px-3.5 py-2 bg-zinc-900 border-b border-zinc-800">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-purple-400" />
              {post.codeSnippet.language}
            </span>
            <button
              onClick={() => handleCopyCode(post.codeSnippet!.code)}
              className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-purple-300 transition-colors"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>
          <pre className="p-3.5 overflow-x-auto text-zinc-200 leading-relaxed">
            <code>{post.codeSnippet.code}</code>
          </pre>
        </div>
      )}

      {/* 3. Interactive Poll */}
      {post.pollOptions && post.pollOptions.length > 0 && (
        <div className="p-3.5 rounded-xl border border-zinc-800 bg-zinc-950/80 mb-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400 mb-2">
            <span className="flex items-center gap-1">
              <BarChart2 className="w-4 h-4 text-purple-400" />
              Pulse Community Poll
            </span>
            <span>{post.pollTotalVotes || 0} votes</span>
          </div>

          {post.pollOptions.map((opt, idx) => {
            const total = post.pollTotalVotes || 1;
            const pct = Math.round((opt.votes / total) * 100);
            const isSelected = post.userVotedIndex === idx;

            return (
              <button
                key={idx}
                disabled={post.userVotedIndex !== undefined}
                onClick={() => votePollOption(post.id, idx)}
                className={`relative w-full text-left p-2.5 rounded-lg border transition-all overflow-hidden ${
                  isSelected 
                    ? 'border-purple-500 bg-purple-950/20 text-purple-200' 
                    : 'border-zinc-800 hover:border-zinc-700 text-zinc-300 bg-zinc-900/40'
                }`}
              >
                {/* Progress bar background */}
                {post.userVotedIndex !== undefined && (
                  <div
                    className="absolute inset-y-0 left-0 bg-purple-600/20 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                )}

                <div className="relative z-10 flex items-center justify-between text-xs font-medium">
                  <span className="truncate pr-2">{opt.text}</span>
                  {post.userVotedIndex !== undefined && (
                    <span className="font-bold text-purple-300 font-mono">{pct}%</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Action Bar (Like, Comment, Share, Bookmark) */}
      <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 text-xs text-zinc-400">
        
        {/* Like Button */}
        <button
          onClick={() => toggleLikePost(post.id)}
          className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
            post.isLiked 
              ? 'text-pink-500 bg-pink-500/10 font-bold' 
              : 'hover:text-pink-400 hover:bg-zinc-800/60'
          }`}
        >
          <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current scale-110' : ''}`} />
          <span>{post.likesCount}</span>
        </button>

        {/* Comment Drawer Toggle */}
        <button
          onClick={() => setIsCommentsOpen(!isCommentsOpen)}
          className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:text-purple-300 hover:bg-zinc-800/60 transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{post.commentsCount}</span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:text-blue-300 hover:bg-zinc-800/60 transition-colors cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>{post.sharesCount}</span>
        </button>

        {/* Bookmark Toggle */}
        <button
          onClick={() => toggleBookmarkPost(post.id)}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            post.isBookmarked 
              ? 'text-purple-400 bg-purple-500/10' 
              : 'hover:text-zinc-200 hover:bg-zinc-800/60'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Expandable Comments Drawer */}
      <AnimatePresence>
        {isCommentsOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-zinc-800/80 space-y-3 overflow-hidden"
          >
            {/* Comment Form */}
            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                alt={currentUser?.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover shrink-0"
              />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={`Comment as ${currentUser?.name || 'Creator'}...`}
                className="flex-1 px-3.5 py-1.5 rounded-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="p-1.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Comment List */}
            <div className="space-y-2.5 pl-2 border-l-2 border-zinc-800">
              {post.comments.length === 0 ? (
                <p className="text-xs text-zinc-500 italic py-1">No comments yet. Start the conversation!</p>
              ) : (
                post.comments.map(c => (
                  <div key={c.id} className="flex items-start justify-between gap-2 text-xs">
                    <div className="flex items-start gap-2 min-w-0">
                      <img
                        src={c.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                        alt={c.authorName}
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-zinc-200">{c.authorName}</span>
                          {c.authorIsVerified && <ShieldCheck className="w-3 h-3 text-purple-400" />}
                          <span className="text-[10px] text-zinc-500">{c.timestamp}</span>
                        </div>
                        <p className="text-zinc-300 mt-0.5 leading-snug">{c.content}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleLikeComment(post.id, c.id)}
                      className={`flex items-center gap-1 text-[11px] shrink-0 p-1 rounded ${
                        c.isLiked ? 'text-pink-500 font-bold' : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      <Heart className={`w-3 h-3 ${c.isLiked ? 'fill-current' : ''}`} />
                      <span>{c.likesCount}</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </article>
  );
};
