import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { PostCard } from './PostCard';
import { 
  ShieldCheck, Sparkles, MapPin, Globe, Edit3, 
  UserPlus, UserCheck, Bookmark, Heart, Grid, List, Crown, X, Save, LogOut,
  MessageCircle, Share2, Send, Terminal, MessageSquare, Camera,
  ChevronLeft, ChevronRight, User as UserIcon, Users, Play, Search, Loader2, Trash2,
  Github, Twitter, Palette, Check, ExternalLink, Lock, AlertTriangle, Layers,
  ImagePlus, UploadCloud, Image as LucideImage, RefreshCw
} from 'lucide-react';

const processImageFile = (file: File, maxWidth = 800, maxHeight = 800, quality = 0.85): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

const AVATAR_PRESETS = [
  { id: 'av_cyber', label: 'Cyber Operative', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80' },
  { id: 'av_hacker', label: 'Neon Hacker', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80' },
  { id: 'av_voyager', label: 'Futuristic Voyager', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80' },
  { id: 'av_architect', label: 'Spatial Architect', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80' },
  { id: 'av_nomad', label: 'Digital Nomad', url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80' },
  { id: 'av_synth', label: 'Audio Synthesist', url: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=600&q=80' },
];

const BANNER_PRESETS = [
  { id: 'bn_tokyo', label: 'Tokyo Cyberpunk', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80' },
  { id: 'bn_obsidian', label: 'Obsidian Atelier', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80' },
  { id: 'bn_cosmic', label: 'Cosmic Nebula', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80' },
  { id: 'bn_horizon', label: 'Cyber Horizon', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80' },
  { id: 'bn_minimal', label: 'Geometric Minimal', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80' },
  { id: 'bn_synthwave', label: 'Sunset Synthwave', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80' },
];

const THEME_ACCENTS: Record<string, { label: string; ring: string; text: string; bg: string; border: string; glow: string; dot: string; gradient: string }> = {
  cyan: { label: 'Neon Cyan', ring: 'ring-cyan-400', text: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/50', glow: 'shadow-[0_0_15px_rgba(0,242,254,0.35)]', dot: 'bg-cyan-400', gradient: 'from-cyan-400 to-blue-500' },
  purple: { label: 'Cyber Violet', ring: 'ring-purple-400', text: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/50', glow: 'shadow-[0_0_15px_rgba(168,85,247,0.35)]', dot: 'bg-purple-400', gradient: 'from-purple-400 to-indigo-500' },
  emerald: { label: 'Matrix Emerald', ring: 'ring-emerald-400', text: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/50', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.35)]', dot: 'bg-emerald-400', gradient: 'from-emerald-400 to-teal-500' },
  amber: { label: 'Imperial Gold', ring: 'ring-amber-400', text: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/50', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.35)]', dot: 'bg-amber-400', gradient: 'from-amber-400 to-orange-500' },
  rose: { label: 'Crimson Flame', ring: 'ring-rose-400', text: 'text-rose-400', bg: 'bg-rose-500/20', border: 'border-rose-500/50', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.35)]', dot: 'bg-rose-400', gradient: 'from-rose-400 to-pink-500' },
};

const STATUS_QUICK_PICKS = [
  '🎮 Streaming ranked guild matches',
  '💻 Compiling shaders & UI architecture',
  '☕ Grinding creative ideas',
  '⚡ Available for collaborations',
  '🚀 Shipping new network features',
  '🎵 In the sound atelier',
];

const PRONOUN_PRESETS = ['they/them', 'she/her', 'he/him', 'they/she', 'they/he', 'any/all'];

export const ProfileView: React.FC = () => {
  const { 
    currentUser, users, activeProfileViewId, 
    posts, toggleFollowUser, updateCurrentUserProfile, 
    setIsProfileSwitcherOpen, logout, toggleLikePost,
    toggleBookmarkPost, addCommentToPost, toggleLikeComment,
    setActiveProfileViewId, startDmWithUser, setActiveTab: setAppContextTab,
    showToast, follows, isFollowingUser, deleteUserAccount
  } = useApp();

  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'liked'>('posts');
  const [viewMode, setViewMode] = useState<'grid' | 'feed'>('grid');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [modalCommentText, setModalCommentText] = useState('');
  const [followModalMode, setFollowModalMode] = useState<'followers' | 'following' | null>(null);
  const [followModalSearch, setFollowModalSearch] = useState('');
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  // Edit profile state
  const [activeEditTab, setActiveEditTab] = useState<'identity' | 'visuals' | 'social' | 'guild'>('identity');
  const [editName, setEditName] = useState(currentUser.name || '');
  const [editTitle, setEditTitle] = useState(currentUser.title || '');
  const [editBio, setEditBio] = useState(currentUser.bio || '');
  const [editWebsite, setEditWebsite] = useState(currentUser.website || '');
  const [editLocation, setEditLocation] = useState(currentUser.location || '');
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar || '');
  const [editBanner, setEditBanner] = useState(currentUser.banner || '');
  const [editPreference, setEditPreference] = useState(currentUser.preference || 'Gaming');
  const [editPreferenceEnabled, setEditPreferenceEnabled] = useState(currentUser.preferenceEnabled !== false);
  const [editPronouns, setEditPronouns] = useState(currentUser.pronouns || '');
  const [editStatusMessage, setEditStatusMessage] = useState(currentUser.statusMessage || '');
  const [editThemeColor, setEditThemeColor] = useState(currentUser.themeColor || 'cyan');
  const [editGithub, setEditGithub] = useState(currentUser.github || '');
  const [editTwitter, setEditTwitter] = useState(currentUser.twitter || '');
  const [editDiscord, setEditDiscord] = useState(currentUser.discord || '');

  // Device gallery upload refs & states
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);

  const handleAvatarGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const dataUrl = await processImageFile(file, 512, 512, 0.9);
      setEditAvatar(dataUrl);
      showToast('Avatar selected from gallery!', 'success');
    } catch (err) {
      showToast('Failed to load image from gallery', 'error');
    } finally {
      setIsUploadingAvatar(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleBannerGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBanner(true);
    try {
      const dataUrl = await processImageFile(file, 1600, 900, 0.85);
      setEditBanner(dataUrl);
      showToast('Header banner selected from gallery!', 'success');
    } catch (err) {
      showToast('Failed to load banner from gallery', 'error');
    } finally {
      setIsUploadingBanner(false);
      if (e.target) e.target.value = '';
    }
  };

  const openEditModal = () => {
    setEditName(currentUser.name || '');
    setEditTitle(currentUser.title || '');
    setEditBio(currentUser.bio || '');
    setEditWebsite(currentUser.website || '');
    setEditLocation(currentUser.location || '');
    setEditAvatar(currentUser.avatar || '');
    setEditBanner(currentUser.banner || '');
    setEditPreference(currentUser.preference || 'Gaming');
    setEditPreferenceEnabled(currentUser.preferenceEnabled !== false);
    setEditPronouns(currentUser.pronouns || '');
    setEditStatusMessage(currentUser.statusMessage || '');
    setEditThemeColor(currentUser.themeColor || 'cyan');
    setEditGithub(currentUser.github || '');
    setEditTwitter(currentUser.twitter || '');
    setEditDiscord(currentUser.discord || '');
    setActiveEditTab('identity');
    setIsEditModalOpen(true);
  };

  // 30-Day Server Membership Lock Rule
  const preferenceJoinedDate = currentUser.preferenceJoinedAt ? new Date(currentUser.preferenceJoinedAt) : new Date();
  const daysPassed = Math.floor((Date.now() - preferenceJoinedDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = Math.max(0, 30 - daysPassed);
  const isPreferenceLocked = daysRemaining > 0;

  const displayedUser = users.find(u => u.id === activeProfileViewId) || currentUser;
  const isOwnProfile = displayedUser.id === currentUser.id;

  const userPosts = posts.filter(p => p.authorId === displayedUser.id);
  const savedPosts = posts.filter(p => p.isBookmarked);
  const likedPosts = posts.filter(p => p.isLiked);

  const activeTabPosts = 
    activeTab === 'posts' ? userPosts :
    activeTab === 'saved' ? savedPosts :
    likedPosts;

  // Real legitimate likes calculation across user posts
  const totalLikes = userPosts.reduce((acc, p) => acc + p.likesCount, 0);

  // Real follows list computed from the follows collection (only other real non-self accounts)
  const displayedUserFollowers = useMemo(() => {
    if (!displayedUser.id) return [];
    const followerIds = follows.filter(f => f.followingId === displayedUser.id).map(f => f.followerId);
    return users.filter(u => followerIds.includes(u.id) && u.id !== displayedUser.id);
  }, [follows, displayedUser.id, users]);

  const displayedUserFollowing = useMemo(() => {
    if (!displayedUser.id) return [];
    const followingIds = follows.filter(f => f.followerId === displayedUser.id).map(f => f.followingId);
    return users.filter(u => followingIds.includes(u.id) && u.id !== displayedUser.id);
  }, [follows, displayedUser.id, users]);

  const handleToggleFollow = async (targetUserId?: string) => {
    const uid = targetUserId || displayedUser.id;
    if (!uid || uid === currentUser.id || isFollowLoading) return;
    setIsFollowLoading(true);
    try {
      await toggleFollowUser(uid);
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUserProfile({
      name: editName.trim() || currentUser.name,
      title: editTitle.trim(),
      bio: editBio.trim(),
      website: editWebsite.trim(),
      location: editLocation.trim(),
      avatar: editAvatar.trim() || currentUser.avatar,
      banner: editBanner.trim() || currentUser.banner,
      preference: editPreference,
      preferenceEnabled: editPreferenceEnabled,
      pronouns: editPronouns.trim(),
      statusMessage: editStatusMessage.trim(),
      themeColor: editThemeColor,
      github: editGithub.trim(),
      twitter: editTwitter.trim(),
      discord: editDiscord.trim()
    });
    setIsEditModalOpen(false);
  };

  // Find current live version of selected post to reflect instant likes, bookmarks, and comments
  const liveSelectedPost = posts.find(p => p.id === selectedPost?.id);

  const handleModalCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalCommentText.trim() || !liveSelectedPost) return;
    addCommentToPost(liveSelectedPost.id, modalCommentText);
    setModalCommentText('');
  };

  const isVerifiedCreator = displayedUser.followersCount >= 1000;
  const isFollowingUserActive = isFollowingUser(displayedUser.id);

  return (
    <div className="w-full max-w-3xl mx-auto pb-24 md:pb-12 space-y-4">
      
      {/* Native Application Profile Header Container */}
      <div className="bg-zinc-900/90 border border-zinc-800/80 rounded-3xl overflow-hidden shadow-xl relative backdrop-blur-md">
        
        {/* Cover Banner */}
        <div className="h-28 sm:h-36 w-full relative bg-gradient-to-br from-[#0F2027] to-[#2C5364] overflow-hidden">
          <img
            src={displayedUser.banner || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'}
            alt="Cover Banner"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-50 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
          
          {/* Header Action Badges / Quick Navigation overlay */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            {isOwnProfile && (
              <>
                <button
                  onClick={() => setIsProfileSwitcherOpen(true)}
                  className="p-2 rounded-full bg-black/60 hover:bg-black/80 text-cyan-300 hover:text-white border border-cyan-500/30 backdrop-blur-md transition-all cursor-pointer"
                  title="Switch Accounts"
                >
                  <Crown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete your entire account and all associated posts permanently?')) {
                      deleteUserAccount(currentUser.id);
                    }
                  }}
                  className="p-2 rounded-full bg-black/60 hover:bg-red-950/80 text-zinc-300 hover:text-red-400 border border-zinc-700/50 backdrop-blur-md transition-all cursor-pointer"
                  title="Delete Entire Account"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={logout}
                  className="p-2 rounded-full bg-black/60 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/50 backdrop-blur-md transition-all cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Profile Details Header Block */}
        <div className="px-5 sm:px-8 pb-6 relative">
          
          {/* Avatar & User Info */}
          <div className="flex flex-col items-center relative -mt-12 sm:-mt-16 mb-4">
            
            {/* Avatar with Glow Ring */}
            <div className="relative group shrink-0 mb-3">
              <div className={`p-1 rounded-full bg-gradient-to-tr ${
                isVerifiedCreator 
                  ? 'from-amber-400 via-cyan-400 to-emerald-400 shadow-[0_0_20px_rgba(0,242,254,0.4)]' 
                  : (THEME_ACCENTS[displayedUser.themeColor || 'cyan']?.gradient 
                    ? `bg-gradient-to-tr ${THEME_ACCENTS[displayedUser.themeColor || 'cyan'].gradient} ${THEME_ACCENTS[displayedUser.themeColor || 'cyan'].glow}`
                    : 'from-cyan-500 to-zinc-700')
              }`}>
                <img
                  src={displayedUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                  alt={displayedUser.name}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-zinc-950 bg-zinc-950 transition-all duration-300"
                />
              </div>

              {isOwnProfile && (
                <button
                  onClick={openEditModal}
                  className="absolute inset-1 flex flex-col items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer text-[10px] font-black"
                >
                  <Camera className="w-5 h-5 mb-0.5 text-cyan-300" />
                  EDIT
                </button>
              )}

              {/* Cyan "+" action badge for edit identity */}
              {isOwnProfile && (
                <button 
                  onClick={openEditModal}
                  className="absolute bottom-1 right-1 p-1 rounded-full bg-cyan-400 text-zinc-950 shadow-lg border-2 border-zinc-950 cursor-pointer hover:bg-cyan-300 transition-colors z-10"
                  title="Customize Profile"
                >
                  <div className="w-3.5 h-3.5 flex items-center justify-center font-black text-xs leading-none">+</div>
                </button>
              )}
            </div>

            {/* User Info & Identity */}
            <div className="space-y-1.5 text-center w-full">
              <div className="flex flex-wrap justify-center items-center gap-1.5">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100 font-display tracking-tight">
                  {displayedUser.name}
                </h1>
                {displayedUser.pronouns && (
                  <span className="text-xs text-zinc-500 font-medium tracking-normal">
                    ({displayedUser.pronouns})
                  </span>
                )}
                {isVerifiedCreator && (
                  <span className="inline-flex items-center gap-1.5">
                    {/* TikTok-style verification badge */}
                    <span 
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-cyan-400 text-zinc-950 shadow-[0_0_8px_rgba(0,242,254,0.5)]" 
                      title="TikTok-Style Verified Creator (1K+ Followers)"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 shadow-[0_0_12px_rgba(0,242,254,0.3)]">
                      <Crown className="w-3 h-3 text-zinc-950" />
                      VIP Creator
                    </span>
                  </span>
                )}
                {displayedUser.preference && displayedUser.preferenceEnabled !== false && (
                  <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded-md border tracking-wide uppercase flex items-center gap-1 ${
                    displayedUser.preference === 'Gaming' 
                      ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                      : displayedUser.preference === 'Developers'
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_8px_rgba(0,242,254,0.2)]'
                      : displayedUser.preference === 'Crypto'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                      : displayedUser.preference === 'Latest News'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                  }`}>
                    {displayedUser.preference === 'Gaming' && '🎮 Gaming Guild'}
                    {displayedUser.preference === 'Developers' && '💻 Code Architect'}
                    {displayedUser.preference === 'Crypto' && '🪙 Crypto Trader'}
                    {displayedUser.preference === 'Latest News' && '📰 News Anchor'}
                    {displayedUser.preference === 'Novels & Study' && '📖 Novels & Study'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-center gap-2 flex-wrap text-sm font-medium">
                <span className="text-zinc-400">@{displayedUser.handle}</span>
                {displayedUser.title && (
                  <>
                    <span className="text-zinc-600">·</span>
                    <span className="text-cyan-400 font-semibold">{displayedUser.title}</span>
                  </>
                )}
              </div>

              {/* Status Message Badge */}
              {displayedUser.statusMessage && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 max-w-md mx-auto shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="truncate">{displayedUser.statusMessage}</span>
                </div>
              )}

              {/* Bio */}
              {displayedUser.bio && (
                <p className="text-xs text-zinc-300 leading-relaxed font-normal max-w-xl mx-auto pt-1">
                  {displayedUser.bio}
                </p>
              )}

              {/* Location, Web Link, and Social Accounts */}
              <div className="flex items-center justify-center gap-3 text-xs text-zinc-400 pt-2 flex-wrap">
                {displayedUser.location && (
                  <span className="flex items-center gap-1 font-medium text-zinc-400">
                    <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span>{displayedUser.location}</span>
                  </span>
                )}

                {displayedUser.website && (
                  <a 
                    href={displayedUser.website.startsWith('http') ? displayedUser.website : `https://${displayedUser.website}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 hover:underline font-bold"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>{displayedUser.website.replace(/^https?:\/\//, '')}</span>
                  </a>
                )}

                {displayedUser.github && (
                  <a 
                    href={displayedUser.github.startsWith('http') ? displayedUser.github : `https://github.com/${displayedUser.github.replace(/^@/, '')}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-1 text-zinc-300 hover:text-white font-medium hover:underline"
                    title="GitHub"
                  >
                    <Github className="w-3.5 h-3.5 shrink-0" />
                    <span>{displayedUser.github.replace(/^https?:\/\/github\.com\//, '@')}</span>
                  </a>
                )}

                {displayedUser.twitter && (
                  <a 
                    href={displayedUser.twitter.startsWith('http') ? displayedUser.twitter : `https://x.com/${displayedUser.twitter.replace(/^@/, '')}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-1 text-zinc-300 hover:text-cyan-300 font-medium hover:underline"
                    title="X / Twitter"
                  >
                    <Twitter className="w-3.5 h-3.5 shrink-0" />
                    <span>{displayedUser.twitter.replace(/^https?:\/\/(x|twitter)\.com\//, '@')}</span>
                  </a>
                )}

                {displayedUser.discord && (
                  <span className="flex items-center gap-1 text-zinc-400 font-medium">
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>{displayedUser.discord}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Social Stats Counters Bar (TikTok Style) */}
          <div className="flex justify-center items-center gap-6 mt-4 mb-4">
            <button
              onClick={() => {
                setFollowModalMode('following');
                setFollowModalSearch('');
              }}
              className="text-center cursor-pointer hover:opacity-80 transition-opacity p-1.5 rounded-xl hover:bg-zinc-800/40"
              title="View accounts followed"
            >
              <span className="block text-base font-black text-zinc-100">{displayedUserFollowing.length}</span>
              <span className="text-[11px] text-zinc-400 font-medium">Following</span>
            </button>
            <div className="w-px h-6 bg-zinc-800"></div>
            <button
              onClick={() => {
                setFollowModalMode('followers');
                setFollowModalSearch('');
              }}
              className="text-center cursor-pointer hover:opacity-80 transition-opacity p-1.5 rounded-xl hover:bg-zinc-800/40"
              title="View followers"
            >
              <span className="block text-base font-black text-zinc-100">{displayedUserFollowers.length.toLocaleString()}</span>
              <span className="text-[11px] text-zinc-400 font-medium">Followers</span>
            </button>
            <div className="w-px h-6 bg-zinc-800"></div>
            <div className="text-center p-1.5">
              <span className="block text-base font-black text-zinc-100">{totalLikes.toLocaleString()}</span>
              <span className="text-[11px] text-zinc-400 font-medium">Likes</span>
            </div>
          </div>

          {/* Action Button Group */}
          <div className="flex justify-center items-center gap-2 mb-4 w-full max-w-sm mx-auto">
            {isOwnProfile ? (
              <>
                <button
                  onClick={openEditModal}
                  className="flex-1 py-3 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-zinc-950 text-sm font-bold shadow-lg shadow-cyan-500/10 transition-all cursor-pointer min-h-[44px]"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => setIsProfileSwitcherOpen(true)}
                  className="flex items-center justify-center p-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all cursor-pointer min-h-[44px] min-w-[44px]"
                  title="Switch Accounts"
                >
                  <UserIcon className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleToggleFollow(displayedUser.id)}
                  disabled={isFollowLoading}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px] ${
                    isFollowingUserActive 
                      ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
                      : 'bg-cyan-400 hover:bg-cyan-300 text-zinc-950 shadow-cyan-500/20'
                  }`}
                >
                  {isFollowLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isFollowingUserActive ? (
                    <>
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => {
                    startDmWithUser(displayedUser);
                    setAppContextTab('messages');
                  }}
                  className="flex items-center justify-center p-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all cursor-pointer min-h-[44px] min-w-[44px]"
                  title="Message"
                >
                  <MessageSquare className="w-5 h-5 text-zinc-200" />
                </button>
              </>
            )}
          </div>

        </div>
      </div>

      {/* App Segmented Navigation - Minimalist Tabs Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800/80">
        
        {/* Navigation Tabs (Flex-1 for edge-to-edge) */}
        <div className="flex flex-1 items-center">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex-1 flex justify-center py-3 min-h-[44px] transition-all cursor-pointer border-b-2 ${
              activeTab === 'posts' 
                ? 'border-zinc-100 text-zinc-100' 
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Grid className={`w-5 h-5 ${activeTab === 'posts' ? 'text-zinc-100' : ''}`} />
          </button>

          {isOwnProfile && (
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 flex justify-center py-3 min-h-[44px] transition-all cursor-pointer border-b-2 ${
                activeTab === 'saved' 
                  ? 'border-zinc-100 text-zinc-100' 
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${activeTab === 'saved' ? 'text-zinc-100' : ''}`} />
            </button>
          )}

          <button
            onClick={() => setActiveTab('liked')}
            className={`flex-1 flex justify-center py-3 min-h-[44px] transition-all cursor-pointer border-b-2 ${
              activeTab === 'liked' 
                ? 'border-zinc-100 text-zinc-100' 
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Heart className={`w-5 h-5 ${activeTab === 'liked' ? 'text-zinc-100' : ''}`} />
          </button>
        </div>
      </div>

      {/* Posts Section Content */}
      <div className="space-y-4">
        {activeTabPosts.length === 0 ? (
          <div className="p-12 text-center bg-zinc-900/40 rounded-3xl border border-zinc-800/60 space-y-2">
            <Bookmark className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="text-xs text-zinc-400 font-bold">No posts found in this section</p>
            <p className="text-[11px] text-zinc-500">Share or engage with content across Pulse to see it here.</p>
          </div>
        ) : viewMode === 'feed' ? (
          /* Interactive Social Feed Stream View */
          <div className="space-y-4">
            {activeTabPosts.map(p => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          /* Modern 3-Column Thumbnail Grid View */
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {activeTabPosts.map(p => {
              const hasImage = !!p.mediaUrl;
              const isCode = p.mediaType === 'code';
              
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPost(p)}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800/80 group cursor-pointer hover:border-cyan-500/50 transition-all duration-300 shadow-md"
                >
                  {hasImage ? (
                    <img
                      src={p.mediaUrl}
                      alt={p.content}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : isCode ? (
                    <div className="absolute inset-0 p-3 flex flex-col justify-between bg-gradient-to-b from-[#18181b] to-[#09090b] text-left">
                      <div className="flex items-center gap-1 text-cyan-400 font-mono text-[9px] uppercase tracking-wider">
                        <Terminal className="w-3 h-3" />
                        <span>{p.codeSnippet?.language || 'code'}</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-mono line-clamp-4 leading-relaxed mt-2 overflow-hidden break-all">
                        {p.codeSnippet?.code}
                      </p>
                      <div className="h-4" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 p-3.5 flex flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 text-left">
                      <p className="text-[11px] sm:text-xs text-zinc-300 leading-relaxed font-medium line-clamp-5 overflow-hidden">
                        {p.content}
                      </p>
                      <div className="h-4" />
                    </div>
                  )}
                  
                  {/* Bottom overlay statistics on hover / touch */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none flex items-end p-2 sm:p-2.5">
                    <div className="flex items-center gap-1.5 text-white text-[11px] font-bold">
                      <Play className="w-4 h-4" />
                      <span>{Math.floor(p.likesCount * 4.2).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Post Inspection Modal */}
      {(() => {
        if (!selectedPost || !liveSelectedPost) return null;
        
        const currentIndex = activeTabPosts.findIndex(p => p.id === liveSelectedPost.id);
        const handlePrevPost = () => {
          if (currentIndex > 0) {
            setSelectedPost(activeTabPosts[currentIndex - 1]);
          }
        };
        const handleNextPost = () => {
          if (currentIndex < activeTabPosts.length - 1) {
            setSelectedPost(activeTabPosts[currentIndex + 1]);
          }
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-200">
            <div className="relative w-full max-w-5xl h-[90vh] md:h-[80vh] bg-[#0c0c0e] border border-zinc-800 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
              
              {/* Close Button on Modal */}
              <button
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 z-40 p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all backdrop-blur cursor-pointer"
                title="Close"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              {/* LEFT SECTION: Visual Screen / Content Display */}
              <div className="w-full md:w-[55%] h-[40%] md:h-full bg-black relative flex items-center justify-center border-b md:border-b-0 md:border-r border-zinc-900">
                
                {/* Navigation Overlays */}
                {currentIndex > 0 && (
                  <button
                    onClick={handlePrevPost}
                    className="absolute left-4 z-40 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-800 text-white/80 hover:text-white border border-zinc-800/80 transition-all cursor-pointer shadow-lg hover:scale-105"
                    title="Previous Post"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                {currentIndex < activeTabPosts.length - 1 && (
                  <button
                    onClick={handleNextPost}
                    className="absolute right-4 z-40 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-800 text-white/80 hover:text-white border border-zinc-800/80 transition-all cursor-pointer shadow-lg hover:scale-105"
                    title="Next Post"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}

                {liveSelectedPost.mediaUrl ? (
                  <>
                    <div className="absolute inset-0 bg-cover bg-center blur-3xl opacity-30 select-none pointer-events-none" style={{ backgroundImage: `url(${liveSelectedPost.mediaUrl})` }} />
                    <img
                      src={liveSelectedPost.mediaUrl}
                      alt={liveSelectedPost.content}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain relative z-10"
                    />
                  </>
                ) : liveSelectedPost.mediaType === 'code' ? (
                  <div className="w-full h-full p-6 flex flex-col justify-between overflow-y-auto font-mono text-xs text-left">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <div className="flex items-center gap-1.5 text-cyan-400 text-[10px] uppercase font-black tracking-wider">
                          <Terminal className="w-4 h-4" />
                          <span>{liveSelectedPost.codeSnippet?.language || 'code'}</span>
                        </div>
                        <span className="text-[10px] text-zinc-500">Snippet Code</span>
                      </div>
                      <pre className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/50 overflow-x-auto text-zinc-200 leading-relaxed font-mono whitespace-pre text-left max-h-[160px] md:max-h-none">
                        <code>{liveSelectedPost.codeSnippet?.code}</code>
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 w-full max-w-md text-left space-y-4">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <p className="text-sm md:text-base text-zinc-200 font-semibold leading-relaxed whitespace-pre-line">
                      "{liveSelectedPost.content}"
                    </p>
                    <div className="h-0.5 w-12 bg-cyan-400 rounded-full" />
                  </div>
                )}
              </div>

              {/* RIGHT SECTION: Profile Info & Comment Drawer */}
              <div className="w-full md:w-[45%] h-[60%] md:h-full flex flex-col bg-zinc-950">
                
                {/* Header bar */}
                <div className="p-4 border-b border-zinc-900 flex items-center justify-between gap-3 shrink-0">
                  <button 
                    onClick={() => {
                      setSelectedPost(null);
                      setActiveProfileViewId(liveSelectedPost.authorId);
                    }}
                    className="flex items-center gap-2.5 text-left min-w-0 hover:opacity-80 transition-opacity cursor-pointer group"
                  >
                    <img
                      src={liveSelectedPost.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                      alt={liveSelectedPost.authorName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-zinc-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-black text-xs text-zinc-200 group-hover:text-cyan-300 transition-colors truncate">
                          {liveSelectedPost.authorName}
                        </span>
                        {liveSelectedPost.authorIsVerified && <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                      </div>
                      <p className="text-[10px] text-zinc-500 truncate">@{liveSelectedPost.authorHandle}</p>
                    </div>
                  </button>
                  {liveSelectedPost.authorId !== currentUser.id && (
                    <button
                      onClick={() => handleToggleFollow(liveSelectedPost.authorId)}
                      disabled={isFollowLoading}
                      className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                        isFollowingUser(liveSelectedPost.authorId)
                          ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700'
                          : 'bg-cyan-400 hover:bg-cyan-300 text-zinc-950 shadow-sm shadow-cyan-500/20'
                      }`}
                    >
                      {isFollowingUser(liveSelectedPost.authorId) ? (
                        <>
                          <UserCheck className="w-3 h-3 text-emerald-400" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Scrollable Post details & comments list */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                  
                  {/* Post caption text description */}
                  <div className="space-y-1.5 pb-3 border-b border-zinc-900 text-left">
                    {liveSelectedPost.mediaUrl && (
                      <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                        {liveSelectedPost.content}
                      </p>
                    )}
                    {liveSelectedPost.tags && liveSelectedPost.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {liveSelectedPost.tags.map((tag: string, i: number) => (
                          <span key={i} className="text-[10px] font-black text-cyan-400">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[9px] text-zinc-600 font-medium">
                      Published • {liveSelectedPost.timestamp}
                    </p>
                  </div>

                  {/* Engagement indicators bar */}
                  <div className="flex items-center justify-between py-1 px-1">
                    <div className="flex items-center gap-4">
                      {/* Like button */}
                      <button
                        onClick={() => toggleLikePost(liveSelectedPost.id)}
                        className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Heart className={`w-4 h-4 ${liveSelectedPost.isLiked ? 'text-red-500 fill-red-500' : 'text-zinc-400'}`} />
                        <span>{liveSelectedPost.likesCount}</span>
                      </button>

                      {/* Bookmark button */}
                      <button
                        onClick={() => toggleBookmarkPost(liveSelectedPost.id)}
                        className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-yellow-500 transition-colors cursor-pointer"
                      >
                        <Bookmark className={`w-4 h-4 ${liveSelectedPost.isBookmarked ? 'text-yellow-500 fill-yellow-500' : 'text-zinc-400'}`} />
                        <span>{liveSelectedPost.isBookmarked ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-mono">
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{liveSelectedPost.sharesCount} shares</span>
                    </div>
                  </div>

                  {/* Comments list */}
                  <div className="pt-2 border-t border-zinc-900/60 text-left">
                    <h4 className="text-xs font-black text-zinc-300 tracking-wide uppercase">
                      Comments ({liveSelectedPost.comments.length})
                    </h4>
                  </div>

                  <div className="space-y-3 pt-1 text-left">
                    {liveSelectedPost.comments.length === 0 ? (
                      <div className="text-center py-8 text-zinc-600 space-y-1">
                        <MessageCircle className="w-7 h-7 mx-auto stroke-[1.5]" />
                        <p className="text-[10px] font-bold text-zinc-500">No comments yet</p>
                        <p className="text-[9px] text-zinc-600">Be the first to share your thoughts!</p>
                      </div>
                    ) : (
                      liveSelectedPost.comments.map((comment: any) => (
                        <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                          <img
                            src={comment.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                            alt={comment.authorName}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover border border-zinc-900 mt-0.5 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-zinc-300 text-[11px]">{comment.authorName}</span>
                              {comment.authorIsVerified && <ShieldCheck className="w-3 h-3 text-cyan-400" />}
                              <span className="text-[9px] text-zinc-500 font-mono">{comment.timestamp}</span>
                            </div>
                            <p className="text-zinc-400 text-[11px] leading-relaxed break-words">
                              {comment.content}
                            </p>
                          </div>
                          <button
                            onClick={() => toggleLikeComment(liveSelectedPost.id, comment.id)}
                            className="p-1 text-zinc-600 hover:text-red-500 transition-colors mt-0.5 shrink-0 cursor-pointer"
                            title="Like Comment"
                          >
                            <Heart className={`w-3 h-3 ${comment.isLiked ? 'text-red-500 fill-red-500' : 'text-zinc-600'}`} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* STICKY BOTTOM COMMENT FORM */}
                <div className="p-3 bg-zinc-950 border-t border-zinc-900 shrink-0">
                  <form onSubmit={handleModalCommentSubmit} className="flex items-center gap-2">
                    <img
                      src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover border border-zinc-800 shrink-0"
                    />
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={modalCommentText}
                        onChange={(e) => setModalCommentText(e.target.value)}
                        placeholder={`Add comment as ${currentUser.name.split(' ')[0]}...`}
                        className="w-full pl-3 pr-9 py-2 rounded-xl bg-zinc-900 border border-zinc-800/85 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                      <button
                        type="submit"
                        disabled={!modalCommentText.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-cyan-400 hover:text-cyan-300 disabled:opacity-30 disabled:text-zinc-600 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Rich Profile Identity Studio Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-900/90 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-zinc-100 font-display">
                    Profile Identity Studio
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Customize your appearance, bio, social links, and creator theme
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)} 
                className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Interactive Card Preview */}
            <div className="px-6 pt-4 pb-2 shrink-0 bg-zinc-950/40 border-b border-zinc-800/60">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>Live Card Preview</span>
              </div>
              
              <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-md">
                {/* Preview Banner */}
                <div className="h-16 w-full relative bg-zinc-950 overflow-hidden">
                  <img
                    src={editBanner || currentUser.banner || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80'}
                    alt="Banner Preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-black/30" />
                </div>

                {/* Preview Header Row */}
                <div className="px-4 pb-3 pt-1 flex items-start gap-3 relative -mt-6">
                  <div className={`p-0.5 rounded-full bg-gradient-to-tr ${THEME_ACCENTS[editThemeColor]?.gradient || 'from-cyan-400 to-blue-500'} ${THEME_ACCENTS[editThemeColor]?.glow || ''} shrink-0`}>
                    <img
                      src={editAvatar || currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                      alt="Avatar Preview"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border-2 border-zinc-950 bg-zinc-950"
                    />
                  </div>
                  
                  <div className="min-w-0 flex-1 pt-6 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black text-zinc-100 truncate">
                        {editName || currentUser.name || 'Your Name'}
                      </span>
                      {editPronouns && (
                        <span className="text-[10px] text-zinc-500 font-medium">
                          ({editPronouns})
                        </span>
                      )}
                      {currentUser.isVerified && (
                        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                      )}
                      <span className="px-1.5 py-0.2 text-[8px] font-black uppercase rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {editPreference} Guild
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>@{currentUser.handle}</span>
                      {editTitle && (
                        <>
                          <span>·</span>
                          <span className={`${THEME_ACCENTS[editThemeColor]?.text || 'text-cyan-400'} font-semibold truncate`}>
                            {editTitle}
                          </span>
                        </>
                      )}
                    </div>

                    {editStatusMessage && (
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-950/80 border border-zinc-800 text-[10px] text-zinc-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        <span className="truncate">{editStatusMessage}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Studio Navigation Tabs */}
            <div className="px-6 pt-3 flex items-center gap-2 border-b border-zinc-800 bg-zinc-900/50 shrink-0 overflow-x-auto">
              {[
                { id: 'identity', label: 'Identity & Bio', icon: UserIcon },
                { id: 'visuals', label: 'Avatars & Banners', icon: Palette },
                { id: 'social', label: 'Social & Links', icon: Globe },
                { id: 'guild', label: 'Guild & Account', icon: ShieldCheck }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeEditTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveEditTab(tab.id as any)}
                    className={`flex items-center gap-1.5 py-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                      isActive 
                        ? 'border-cyan-400 text-cyan-300' 
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Form Content */}
            <form onSubmit={handleSaveProfile} className="flex-1 overflow-y-auto p-6 space-y-5 text-left">
              
              {/* TAB 1: IDENTITY & BIO */}
              {activeEditTab === 'identity' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide">Display Name</label>
                        <span className="text-[10px] text-zinc-500">{editName.length}/32</span>
                      </div>
                      <input
                        type="text"
                        maxLength={32}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400 focus:border-cyan-500/50"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide">Title / Profession</label>
                        <span className="text-[10px] text-zinc-500">{editTitle.length}/40</span>
                      </div>
                      <input
                        type="text"
                        maxLength={40}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="e.g. Lead UI Architect, Game Dev, Pro Gamer"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400 focus:border-cyan-500/50"
                      />
                    </div>
                  </div>

                  {/* Pronouns */}
                  <div>
                    <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block mb-1.5">Pronouns</label>
                    <div className="flex items-center gap-1.5 flex-wrap mb-2">
                      {PRONOUN_PRESETS.map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setEditPronouns(p)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                            editPronouns === p 
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' 
                              : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      maxLength={24}
                      value={editPronouns}
                      onChange={(e) => setEditPronouns(e.target.value)}
                      placeholder="Or enter custom pronouns"
                      className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>

                  {/* Status Message & Quick Suggestions */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide">Status Activity</label>
                      <span className="text-[10px] text-zinc-500">{editStatusMessage.length}/60</span>
                    </div>
                    <input
                      type="text"
                      maxLength={60}
                      value={editStatusMessage}
                      onChange={(e) => setEditStatusMessage(e.target.value)}
                      placeholder="What are you working on or playing right now?"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400 mb-2"
                    />
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-zinc-500 font-semibold">Quick picks:</span>
                      {STATUS_QUICK_PICKS.map(s => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setEditStatusMessage(s)}
                          className="px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-400 hover:text-cyan-300 hover:border-zinc-700 transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide">Bio / About</label>
                      <span className="text-[10px] text-zinc-500">{editBio.length}/280</span>
                    </div>
                    <textarea
                      maxLength={280}
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="Tell the community about your projects, skills, or favorite games..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 resize-none focus:outline-none focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: VISUALS, AVATARS, BANNERS & ACCENTS */}
              {activeEditTab === 'visuals' && (
                <div className="space-y-6">
                  {/* Hidden native file inputs for phone gallery / photo library */}
                  <input
                    type="file"
                    ref={avatarFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarGalleryUpload}
                  />
                  <input
                    type="file"
                    ref={bannerFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleBannerGalleryUpload}
                  />

                  {/* Section 1: Avatar Studio */}
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          <Camera className="w-4 h-4" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-zinc-100 uppercase tracking-wide block">
                            Profile Avatar
                          </label>
                          <p className="text-[10px] text-zinc-400">
                            Upload from your device gallery or choose a preset
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-zinc-400 px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800">
                        {editAvatar && !AVATAR_PRESETS.some(p => p.url === editAvatar) ? 'Gallery / Custom' : 'Preset'}
                      </span>
                    </div>

                    {/* Avatar Selection Grid (Phone Focused) */}
                    <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5">
                      {/* Option 1: Gallery Upload Card */}
                      <button
                        type="button"
                        disabled={isUploadingAvatar}
                        onClick={() => avatarFileInputRef.current?.click()}
                        className={`relative rounded-2xl border-2 border-dashed p-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer min-h-[96px] group ${
                          editAvatar && !AVATAR_PRESETS.some(p => p.url === editAvatar)
                            ? 'border-cyan-400 bg-cyan-950/30 ring-2 ring-cyan-400/30'
                            : 'border-zinc-700 hover:border-cyan-400/70 bg-zinc-900/80 hover:bg-zinc-900'
                        }`}
                      >
                        {isUploadingAvatar ? (
                          <div className="flex flex-col items-center gap-1 text-cyan-400">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span className="text-[9px] font-bold">Loading...</span>
                          </div>
                        ) : (
                          <>
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-300 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                              <ImagePlus className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold text-zinc-200 leading-tight">
                              From Gallery
                            </span>
                            <span className="text-[8px] text-zinc-500 mt-0.5">
                              Photo / Camera
                            </span>
                          </>
                        )}
                        {editAvatar && !AVATAR_PRESETS.some(p => p.url === editAvatar) && (
                          <div className="absolute top-1 right-1 p-0.5 rounded-full bg-cyan-400 text-zinc-950">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>

                      {/* Presets List */}
                      {AVATAR_PRESETS.map(preset => {
                        const isSelected = editAvatar === preset.url;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setEditAvatar(preset.url)}
                            className={`relative group rounded-2xl overflow-hidden border p-1 transition-all cursor-pointer min-h-[96px] flex flex-col items-center justify-between ${
                              isSelected 
                                ? 'border-cyan-400 bg-cyan-950/20 ring-2 ring-cyan-400/40 scale-[1.02]' 
                                : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                            }`}
                          >
                            <div className="w-full aspect-square relative rounded-xl overflow-hidden bg-zinc-950">
                              <img
                                src={preset.url}
                                alt={preset.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              {isSelected && (
                                <div className="absolute inset-0 bg-cyan-950/40 flex items-center justify-center">
                                  <Check className="w-5 h-5 text-cyan-300 drop-shadow" />
                                </div>
                              )}
                            </div>
                            <span className="block text-[9px] text-zinc-400 font-medium truncate w-full text-center mt-1">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom URL Input for Avatar */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-semibold text-zinc-400">Or Paste Image URL</label>
                        {editAvatar && (
                          <button
                            type="button"
                            onClick={() => setEditAvatar('')}
                            className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <input
                        type="url"
                        value={editAvatar}
                        onChange={(e) => setEditAvatar(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Section 2: Header Banner Studio */}
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          <LucideImage className="w-4 h-4" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-zinc-100 uppercase tracking-wide block">
                            Header Banner Backdrop
                          </label>
                          <p className="text-[10px] text-zinc-400">
                            Widescreen panoramic cover photo for your profile
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-zinc-400 px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800">
                        {editBanner && !BANNER_PRESETS.some(p => p.url === editBanner) ? 'Gallery / Custom' : 'Preset'}
                      </span>
                    </div>

                    {/* Banner Gallery Upload Big Button */}
                    <button
                      type="button"
                      disabled={isUploadingBanner}
                      onClick={() => bannerFileInputRef.current?.click()}
                      className={`w-full py-3 px-4 rounded-xl border-2 border-dashed flex items-center justify-between text-left transition-all cursor-pointer group ${
                        editBanner && !BANNER_PRESETS.some(p => p.url === editBanner)
                          ? 'border-cyan-400 bg-cyan-950/30 ring-2 ring-cyan-400/30'
                          : 'border-zinc-700 hover:border-cyan-400/70 bg-zinc-900/90 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-300 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          {isUploadingBanner ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <ImagePlus className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-100 block">
                            {isUploadingBanner ? 'Uploading from gallery...' : 'Upload Banner from Gallery'}
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            Tap to pick widescreen photo, wallpaper, or artwork
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-cyan-300 group-hover:bg-cyan-400 group-hover:text-zinc-950 transition-colors">
                        Browse Photos
                      </span>
                    </button>

                    {/* Banner Presets Grid (2 columns on mobile, 3 on desktop) */}
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-2">
                        Or Choose Curated Presets
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {BANNER_PRESETS.map(preset => {
                          const isSelected = editBanner === preset.url;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setEditBanner(preset.url)}
                              className={`relative group rounded-xl overflow-hidden border transition-all cursor-pointer text-left ${
                                isSelected 
                                  ? 'border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg' 
                                  : 'border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              <div className="h-16 sm:h-20 w-full relative">
                                <img
                                  src={preset.url}
                                  alt={preset.label}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                                <span className="absolute bottom-1.5 left-2 right-2 text-[10px] font-bold text-white drop-shadow truncate">
                                  {preset.label}
                                </span>
                                {isSelected && (
                                  <div className="absolute top-1.5 right-1.5 p-0.5 rounded-full bg-cyan-400 text-zinc-950">
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom URL Input for Banner */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-semibold text-zinc-400">Or Paste Banner URL</label>
                        {editBanner && (
                          <button
                            type="button"
                            onClick={() => setEditBanner('')}
                            className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <input
                        type="url"
                        value={editBanner}
                        onChange={(e) => setEditBanner(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Section 3: Theme Accent Glow Color */}
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-2.5">
                    <label className="text-xs font-bold text-zinc-100 uppercase tracking-wide block">
                      Profile Theme Accent Glow
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {Object.entries(THEME_ACCENTS).map(([key, accent]) => {
                        const isSelected = editThemeColor === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setEditThemeColor(key)}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                              isSelected 
                                ? `${accent.border} ${accent.bg} ${accent.glow} shadow-sm font-bold` 
                                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                            }`}
                          >
                            <span className={`w-3.5 h-3.5 rounded-full ${accent.dot} shrink-0`} />
                            <span className="text-xs truncate">{accent.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SOCIAL & LINKS */}
              {activeEditTab === 'social' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Location</span>
                      </label>
                      <input
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        placeholder="e.g. San Francisco, CA / Tokyo / Global"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block mb-1 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Website / Portfolio</span>
                      </label>
                      <input
                        type="text"
                        value={editWebsite}
                        onChange={(e) => setEditWebsite(e.target.value)}
                        placeholder="https://yourportfolio.dev"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-800 space-y-3">
                    <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                      Creator Social Profiles
                    </p>

                    <div>
                      <label className="text-[10px] font-semibold text-zinc-400 block mb-1 flex items-center gap-1.5">
                        <Github className="w-3.5 h-3.5 text-zinc-400" />
                        <span>GitHub Username</span>
                      </label>
                      <input
                        type="text"
                        value={editGithub}
                        onChange={(e) => setEditGithub(e.target.value)}
                        placeholder="username or github.com/username"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-zinc-400 block mb-1 flex items-center gap-1.5">
                        <Twitter className="w-3.5 h-3.5 text-cyan-400" />
                        <span>X / Twitter Handle</span>
                      </label>
                      <input
                        type="text"
                        value={editTwitter}
                        onChange={(e) => setEditTwitter(e.target.value)}
                        placeholder="@handle or x.com/handle"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-zinc-400 block mb-1 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Discord Tag / Community</span>
                      </label>
                      <input
                        type="text"
                        value={editDiscord}
                        onChange={(e) => setEditDiscord(e.target.value)}
                        placeholder="username#0000 or discord.gg/..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: GUILD & ACCOUNT DANGER ZONE */}
              {activeEditTab === 'guild' && (
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <label className="text-[11px] font-bold text-zinc-300 uppercase tracking-wide block">
                          Single Server Community Guild
                        </label>
                        <p className="text-[10px] text-zinc-500">
                          Your primary channel home server. 30-day cooldown policy enforces true community commitment.
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={editPreferenceEnabled}
                          onChange={(e) => setEditPreferenceEnabled(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-7 h-4 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-300 after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-cyan-400"></div>
                        <span className="ml-1.5 text-[10px] text-zinc-400 font-semibold">{editPreferenceEnabled ? 'Active' : 'Disabled'}</span>
                      </label>
                    </div>

                    {/* 30-Day Lock Warning Badge */}
                    {isPreferenceLocked && (
                      <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2.5 mb-3">
                        <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Guild Membership Cooldown Active</span>
                          <span className="text-[11px] text-amber-300/80 block">
                            Enrolled in <strong className="text-amber-100">{currentUser.preference || 'Gaming'}</strong>. Changes are locked for {daysRemaining} more days.
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(['Gaming', 'Developers', 'Crypto', 'Novels & Study', 'Latest News'] as const).map(pref => {
                        const isSelected = editPreference === pref;
                        const icon = pref === 'Gaming' ? '🎮' : pref === 'Developers' ? '💻' : pref === 'Crypto' ? '🪙' : pref === 'Novels & Study' ? '📖' : '📰';
                        return (
                          <button
                            key={pref}
                            type="button"
                            disabled={isPreferenceLocked && pref !== currentUser.preference}
                            onClick={() => {
                              if (isPreferenceLocked && pref !== currentUser.preference) {
                                showToast(`Guild locked! Cooldown active for ${daysRemaining} days.`, 'info');
                                return;
                              }
                              setEditPreference(pref);
                            }}
                            className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-center flex items-center justify-center gap-2 ${
                              isSelected
                                ? 'bg-cyan-950/60 border-cyan-500/60 text-cyan-200 shadow-[0_0_10px_rgba(0,242,254,0.3)] font-bold'
                                : isPreferenceLocked
                                ? 'bg-zinc-950/50 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-60'
                                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer'
                            }`}
                          >
                            <span>{icon}</span>
                            <span className="truncate">{pref}</span>
                            {isPreferenceLocked && pref !== currentUser.preference && (
                              <Lock className="w-3 h-3 text-zinc-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="pt-4 border-t border-red-500/20 rounded-2xl bg-red-950/10 border p-4 space-y-3">
                    <div className="flex items-center gap-2 text-red-400">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-bold uppercase tracking-wider">Account Danger Zone</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Permanently wipe your account identity, posts, messages, and followers from the database.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditModalOpen(false);
                        if (confirm('Permanently delete your entire account and all data? This cannot be undone.')) {
                          deleteUserAccount(currentUser.id);
                        }
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 text-red-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                      <span>Permanently Delete My Account</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons Footer */}
              <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-3 sticky bottom-0 bg-zinc-900/95 backdrop-blur-md -mx-6 -mb-6 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-zinc-950 text-xs font-black shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/35 transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Profile Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Followers & Following Modal */}
      {followModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFollowModalMode('following')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    followModalMode === 'following'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,242,254,0.2)]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Following ({displayedUserFollowing.length})
                </button>
                <button
                  onClick={() => setFollowModalMode('followers')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    followModalMode === 'followers'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,242,254,0.2)]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Followers ({displayedUserFollowers.length})
                </button>
              </div>

              <button
                onClick={() => setFollowModalMode(null)}
                className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter search input */}
            <div className="p-3 border-b border-zinc-800/80 bg-zinc-950/40">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={followModalSearch}
                  onChange={(e) => setFollowModalSearch(e.target.value)}
                  placeholder={`Search ${followModalMode}...`}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
                {followModalSearch && (
                  <button
                    onClick={() => setFollowModalSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* List of Users */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 divide-y divide-zinc-800/40">
              {(() => {
                const targetList = followModalMode === 'followers' ? displayedUserFollowers : displayedUserFollowing;
                const filtered = targetList.filter(u => {
                  if (!followModalSearch.trim()) return true;
                  const query = followModalSearch.toLowerCase();
                  return u.name.toLowerCase().includes(query) || u.handle.toLowerCase().includes(query);
                });

                if (filtered.length === 0) {
                  return (
                    <div className="py-12 text-center space-y-2">
                      <div className="w-12 h-12 mx-auto rounded-full bg-zinc-800/60 flex items-center justify-center text-zinc-500">
                        <UserIcon className="w-6 h-6" />
                      </div>
                      <p className="text-xs text-zinc-400 font-medium">
                        {followModalSearch ? 'No creators found matching your search' : followModalMode === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
                      </p>
                      {followModalMode === 'following' && isOwnProfile && (
                        <p className="text-[11px] text-zinc-500">
                          Explore creators on Aces Network and hit follow to see them here!
                        </p>
                      )}
                    </div>
                  );
                }

                return filtered.map(u => {
                  const isCurrent = u.id === currentUser.id;
                  const isFollowingThisUser = isFollowingUser(u.id);

                  return (
                    <div key={u.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3">
                      <button
                        onClick={() => {
                          setActiveProfileViewId(u.id);
                          setFollowModalMode(null);
                        }}
                        className="flex items-center gap-3 min-w-0 text-left hover:opacity-80 transition-opacity cursor-pointer group flex-1"
                      >
                        <img
                          src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                          alt={u.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-zinc-700 group-hover:border-cyan-400 transition-colors shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-zinc-200 group-hover:text-cyan-300 transition-colors truncate">
                              {u.name}
                            </span>
                            {u.followersCount >= 1000 && (
                              <>
                                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-cyan-400 text-zinc-950 shrink-0" title="TikTok-Style Verified">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                                <Crown className="w-3 h-3 text-amber-400 shrink-0" title="VIP Creator" />
                              </>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-500 truncate">@{u.handle}</p>
                          {u.bio && (
                            <p className="text-[10px] text-zinc-400 truncate mt-0.5 max-w-[200px]">{u.bio}</p>
                          )}
                        </div>
                      </button>

                      {!isCurrent && (
                        <button
                          onClick={() => handleToggleFollow(u.id)}
                          disabled={isFollowLoading}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                            isFollowingThisUser
                              ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700'
                              : 'bg-cyan-400 hover:bg-cyan-300 text-zinc-950 shadow-md shadow-cyan-500/20'
                          }`}
                        >
                          {isFollowingThisUser ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Follow</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                });
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-zinc-800 bg-zinc-950/40 text-center">
              <span className="text-[10px] text-zinc-500">
                Aces Network Creator Graph • Live Firestore Sync
              </span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
