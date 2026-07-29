import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  User, Story, Post, CommunityServer, ChatMessage, 
  DirectMessageThread, DirectMessage, TrendingTopic, ActiveTab, Comment 
} from '../types';
import { 
  SEED_USERS, SEED_STORIES, SEED_POSTS, SEED_SERVERS, 
  SEED_CHAT_MESSAGES, SEED_DM_THREADS, SEED_DIRECT_MESSAGES, SEED_TRENDING 
} from '../data/seedData';

interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'purple';
}

interface AppContextType {
  // Navigation & UI
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeProfileViewId: string | null;
  setActiveProfileViewId: (userId: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'purple') => void;
  removeToast: (id: string) => void;

  // Active User & Authentication
  currentUser: User;
  users: User[];
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  signUp: (userData: Partial<User>) => void;
  logout: () => void;
  addUser: (userData: Partial<User>) => void;
  switchProfile: (userId: string) => void;
  updateCurrentUserProfile: (updates: Partial<User>) => void;
  toggleFollowUser: (userId: string) => void;
  isProfileSwitcherOpen: boolean;
  setIsProfileSwitcherOpen: (open: boolean) => void;
  isInstallModalOpen: boolean;
  setIsInstallModalOpen: (open: boolean) => void;

  // Posts & Feed
  posts: Post[];
  addPost: (postData: Partial<Post>) => void;
  toggleLikePost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  addCommentToPost: (postId: string, content: string) => void;
  toggleLikeComment: (postId: string, commentId: string) => void;
  votePollOption: (postId: string, optionIndex: number) => void;
  deletePost: (postId: string) => void;
  isPostComposerOpen: boolean;
  setIsPostComposerOpen: (open: boolean) => void;
  feedFilter: 'all' | 'following' | 'vip' | 'media';
  setFeedFilter: (filter: 'all' | 'following' | 'vip' | 'media') => void;

  // Stories
  stories: Story[];
  addStory: (mediaUrl: string, caption: string) => void;
  activeStoryIndex: number | null;
  setActiveStoryIndex: (index: number | null) => void;

  // Servers & Community Channels
  servers: CommunityServer[];
  activeServerId: string;
  setActiveServerId: (id: string) => void;
  activeChannelId: string;
  setActiveChannelId: (id: string) => void;
  chatMessages: Record<string, ChatMessage[]>;
  sendChatMessage: (content: string, codeSnippet?: { language: string; code: string }, mediaUrl?: string) => void;
  toggleChatMessageReaction: (channelId: string, messageId: string, emoji: string) => void;

  // Direct Messages
  dmThreads: DirectMessageThread[];
  activeDmThreadId: string | null;
  setActiveDmThreadId: (threadId: string | null) => void;
  directMessages: Record<string, DirectMessage[]>;
  sendDirectMessage: (threadId: string, content: string, mediaUrl?: string) => void;
  startDmWithUser: (user: User) => void;

  // Explore & Trending
  trendingTopics: TrendingTopic[];

  // Data Reset
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'pulse_app_clean_v3';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state from LocalStorage or Fallback to Seed Data
  const [rawUsers, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_users');
      return saved ? JSON.parse(saved) : SEED_USERS;
    } catch {
      return SEED_USERS;
    }
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_current_user_id');
      return saved || 'usr_new_1';
    } catch {
      return 'usr_new_1';
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_authenticated');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_posts');
      return saved ? JSON.parse(saved) : SEED_POSTS;
    } catch {
      return SEED_POSTS;
    }
  });

  // Dynamically compute VIP and Verified status for users based on 10k followers + 1m likes criteria
  const users = useMemo(() => {
    return rawUsers.map(u => {
      const userPosts = posts.filter(p => p.authorId === u.id);
      const totalLikes = userPosts.reduce((acc, p) => acc + p.likesCount, 0);
      
      const meetsVipCriteria = u.followersCount >= 10000 && totalLikes >= 1000000;
      
      // Determine if they are newly registered/newly created.
      // Seed users are NOT newly registered, except usr_new_1 which is the default new profile.
      const isNewUser = u.id === 'usr_new_1' || !SEED_USERS.some(su => su.id === u.id);
      
      return {
        ...u,
        isVip: isNewUser ? meetsVipCriteria : (u.isVip || meetsVipCriteria),
        isVerified: isNewUser ? meetsVipCriteria : (u.isVerified || meetsVipCriteria)
      };
    });
  }, [rawUsers, posts]);

  const currentUser = users.find(u => u.id === currentUserId) || users[0] || SEED_USERS[0];

  const [stories, setStories] = useState<Story[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_stories');
      return saved ? JSON.parse(saved) : SEED_STORIES;
    } catch {
      return SEED_STORIES;
    }
  });

  const [servers] = useState<CommunityServer[]>(SEED_SERVERS);
  const [activeServerId, setActiveServerId] = useState<string>('srv_design');
  const [activeChannelId, setActiveChannelId] = useState<string>('ch_design_general');

  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_chat');
      return saved ? JSON.parse(saved) : SEED_CHAT_MESSAGES;
    } catch {
      return SEED_CHAT_MESSAGES;
    }
  });

  const [dmThreads, setDmThreads] = useState<DirectMessageThread[]>(SEED_DM_THREADS);
  const [activeDmThreadId, setActiveDmThreadId] = useState<string | null>('dm_elena');
  const [directMessages, setDirectMessages] = useState<Record<string, DirectMessage[]>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_dms');
      return saved ? JSON.parse(saved) : SEED_DIRECT_MESSAGES;
    } catch {
      return SEED_DIRECT_MESSAGES;
    }
  });

  const [trendingTopics] = useState<TrendingTopic[]>(SEED_TRENDING);

  // Synchronize DM Threads when users list or follows change
  useEffect(() => {
    const followedUsers = users.filter(u => u.id !== currentUserId && u.followersCount % 2 === 1);
    
    setDmThreads(prev => {
      const updatedMap = new Map<string, DirectMessageThread>();
      
      // Keep existing threads that have actual messages or are still followed
      prev.forEach(t => {
        const hasMessages = directMessages[t.id] && directMessages[t.id].length > 0;
        const stillFollowed = users.some(u => u.id === t.participant.id && u.followersCount % 2 === 1);
        if (hasMessages || stillFollowed) {
          const latestUser = users.find(u => u.id === t.participant.id);
          updatedMap.set(t.id, {
            ...t,
            participant: latestUser || t.participant
          });
        }
      });
      
      // Add threads for followed users if not already present
      followedUsers.forEach(user => {
        const threadId = 'dm_' + user.id;
        if (!updatedMap.has(threadId)) {
          const messages = directMessages[threadId] || [];
          const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;
          
          updatedMap.set(threadId, {
            id: threadId,
            participant: user,
            lastMessage: lastMsg ? lastMsg.content : 'Tap to start chatting',
            lastMessageTime: lastMsg ? lastMsg.timestamp : 'Just now',
            unreadCount: 0
          });
        }
      });
      
      const updatedList = Array.from(updatedMap.values());
      
      if (JSON.stringify(prev) !== JSON.stringify(updatedList)) {
        return updatedList;
      }
      return prev;
    });
  }, [users, currentUserId, directMessages]);

  // UI State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [activeProfileViewId, setActiveProfileViewId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'following' | 'vip' | 'media'>('all');
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [isPostComposerOpen, setIsPostComposerOpen] = useState<boolean>(false);
  const [isProfileSwitcherOpen, setIsProfileSwitcherOpen] = useState<boolean>(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // LocalStorage Saver
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY + '_users', JSON.stringify(rawUsers));
      localStorage.setItem(LOCAL_STORAGE_KEY + '_current_user_id', currentUserId);
      localStorage.setItem(LOCAL_STORAGE_KEY + '_authenticated', isAuthenticated ? 'true' : 'false');
      localStorage.setItem(LOCAL_STORAGE_KEY + '_posts', JSON.stringify(posts));
      localStorage.setItem(LOCAL_STORAGE_KEY + '_stories', JSON.stringify(stories));
      localStorage.setItem(LOCAL_STORAGE_KEY + '_chat', JSON.stringify(chatMessages));
      localStorage.setItem(LOCAL_STORAGE_KEY + '_dms', JSON.stringify(directMessages));
    } catch (err) {
      console.warn('LocalStorage save error:', err);
    }
  }, [rawUsers, currentUserId, isAuthenticated, posts, stories, chatMessages, directMessages]);

  // Toast System
  const showToast = (message: string, type: 'success' | 'info' | 'purple' = 'purple') => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Authentication & Signup
  const signUp = (userData: Partial<User>) => {
    const newUser: User = {
      id: 'usr_' + Date.now(),
      name: userData.name || 'New Creator',
      handle: userData.handle || 'creator_' + Math.floor(Math.random() * 1000),
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      banner: userData.banner || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
      bio: userData.bio || 'Welcome to my Aces profile!',
      isVip: userData.isVip ?? false,
      isVerified: userData.isVerified ?? false,
      title: userData.title || 'Creator',
      location: userData.location || 'Global',
      website: userData.website || '',
      followersCount: 0,
      followingCount: 0,
      status: 'online',
      statusMessage: 'Joined Aces Network ♠️',
      role: 'Creator',
      badges: ['Aces Member'],
      preference: userData.preference || null,
      preferenceEnabled: userData.preferenceEnabled ?? true
    };

    setUsers(prev => [...prev.filter(u => u.id !== newUser.id), newUser]);
    setCurrentUserId(newUser.id);
    setIsAuthenticated(true);

    if (newUser.preference === 'Gaming') {
      setActiveServerId('srv_gaming');
      setActiveChannelId('ch_gaming_general');
      setActiveTab('servers');
    } else if (newUser.preference === 'Latest News') {
      setActiveServerId('srv_news');
      setActiveChannelId('ch_news_headlines');
      setActiveTab('servers');
    } else if (newUser.preference === 'Reading') {
      setActiveServerId('srv_reading');
      setActiveChannelId('ch_reading_general');
      setActiveTab('servers');
    }

    showToast(`Welcome to Aces Network, ${newUser.name}!`, 'success');
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast('Signed out of Aces session', 'info');
  };

  // Profile Switching & Account Creation
  const addUser = (userData: Partial<User>) => {
    const newUser: User = {
      id: 'usr_' + Date.now(),
      name: userData.name || 'New Creator',
      handle: userData.handle || 'user_' + Math.floor(Math.random() * 1000),
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      banner: userData.banner || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
      bio: userData.bio || 'Welcome to my Aces profile!',
      isVip: userData.isVip ?? false,
      isVerified: userData.isVerified ?? false,
      title: userData.title || 'Creator',
      location: userData.location || 'Global',
      website: userData.website || '',
      followersCount: 0,
      followingCount: 0,
      status: 'online',
      statusMessage: 'Joined Aces Network ♠️',
      role: 'Creator',
      badges: ['Aces Member'],
      preference: userData.preference || 'Gaming',
      preferenceEnabled: userData.preferenceEnabled ?? true
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUserId(newUser.id);

    if (newUser.preference === 'Gaming') {
      setActiveServerId('srv_gaming');
      setActiveChannelId('ch_gaming_general');
      setActiveTab('servers');
    } else if (newUser.preference === 'Latest News') {
      setActiveServerId('srv_news');
      setActiveChannelId('ch_news_headlines');
      setActiveTab('servers');
    } else if (newUser.preference === 'Reading') {
      setActiveServerId('srv_reading');
      setActiveChannelId('ch_reading_general');
      setActiveTab('servers');
    }

    showToast(`Created profile for ${newUser.name} & switched!`, 'success');
  };

  const switchProfile = (userId: string) => {
    const targetUser = users.find(u => u.id === userId);
    if (targetUser) {
      setCurrentUserId(userId);

      if (targetUser.preference === 'Gaming' && targetUser.preferenceEnabled !== false) {
        setActiveServerId('srv_gaming');
        setActiveChannelId('ch_gaming_general');
      } else if (targetUser.preference === 'Latest News' && targetUser.preferenceEnabled !== false) {
        setActiveServerId('srv_news');
        setActiveChannelId('ch_news_headlines');
      } else if (targetUser.preference === 'Reading' && targetUser.preferenceEnabled !== false) {
        setActiveServerId('srv_reading');
        setActiveChannelId('ch_reading_general');
      }

      showToast(`Switched active profile to ${targetUser.name}`, 'purple');
      setIsProfileSwitcherOpen(false);
    }
  };

  const updateCurrentUserProfile = (updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...updates } : u));
    showToast('Profile settings updated successfully', 'success');
  };

  const toggleFollowUser = (userId: string) => {
    if (userId === currentUser.id) return;
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const isFollowing = u.followersCount % 2 === 1; // simple mock condition
        return {
          ...u,
          followersCount: isFollowing ? u.followersCount - 1 : u.followersCount + 1
        };
      }
      return u;
    }));
    showToast(`Updated follow status`, 'info');
  };

  // Post Actions
  const addPost = (postData: Partial<Post>) => {
    const newPost: Post = {
      id: 'post_' + Date.now(),
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorHandle: currentUser.handle,
      authorAvatar: currentUser.avatar,
      authorIsVerified: currentUser.isVerified,
      authorIsVip: currentUser.isVip,
      authorTitle: currentUser.title,
      content: postData.content || '',
      mediaUrl: postData.mediaUrl,
      mediaType: postData.mediaType,
      codeSnippet: postData.codeSnippet,
      pollOptions: postData.pollOptions,
      pollTotalVotes: postData.pollOptions ? 0 : undefined,
      tags: postData.tags || ['Pulse'],
      timestamp: 'Just now',
      likesCount: 0,
      isLiked: false,
      commentsCount: 0,
      comments: [],
      sharesCount: 0,
      isBookmarked: false,
      category: postData.category || 'General'
    };

    setPosts(prev => [newPost, ...prev]);
    setIsPostComposerOpen(false);
    showToast('Published to your Pulse feed!', 'success');
  };

  const toggleLikePost = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const nextLiked = !p.isLiked;
        return {
          ...p,
          isLiked: nextLiked,
          likesCount: nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1)
        };
      }
      return p;
    }));
  };

  const toggleBookmarkPost = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const nextBM = !p.isBookmarked;
        if (nextBM) showToast('Saved post to bookmarks', 'info');
        return { ...p, isBookmarked: nextBM };
      }
      return p;
    }));
  };

  const addCommentToPost = (postId: string, content: string) => {
    if (!content.trim()) return;
    const newComment: Comment = {
      id: 'c_' + Date.now(),
      postId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorHandle: currentUser.handle,
      authorAvatar: currentUser.avatar,
      authorIsVerified: currentUser.isVerified,
      content,
      timestamp: 'Just now',
      likesCount: 0,
      isLiked: false
    };

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          commentsCount: p.commentsCount + 1,
          comments: [...p.comments, newComment]
        };
      }
      return p;
    }));
    showToast('Comment added', 'success');
  };

  const toggleLikeComment = (postId: string, commentId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: p.comments.map(c => {
            if (c.id === commentId) {
              const nextLiked = !c.isLiked;
              return {
                ...c,
                isLiked: nextLiked,
                likesCount: nextLiked ? c.likesCount + 1 : Math.max(0, c.likesCount - 1)
              };
            }
            return c;
          })
        };
      }
      return p;
    }));
  };

  const votePollOption = (postId: string, optionIndex: number) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId && p.pollOptions) {
        if (p.userVotedIndex !== undefined) return p; // already voted
        const updatedOptions = p.pollOptions.map((opt, idx) => {
          if (idx === optionIndex) {
            return { ...opt, votes: opt.votes + 1 };
          }
          return opt;
        });
        return {
          ...p,
          pollOptions: updatedOptions,
          pollTotalVotes: (p.pollTotalVotes || 0) + 1,
          userVotedIndex: optionIndex
        };
      }
      return p;
    }));
    showToast('Vote submitted!', 'purple');
  };

  const deletePost = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    showToast('Post removed', 'info');
  };

  // Story Actions
  const addStory = (mediaUrl: string, caption: string) => {
    const newStory: Story = {
      id: 'story_' + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      userHandle: currentUser.handle,
      userAvatar: currentUser.avatar,
      userIsVerified: currentUser.isVerified,
      mediaUrl,
      mediaType: 'image',
      caption,
      timestamp: 'Just now',
      isUnread: true,
      viewsCount: 1
    };
    setStories(prev => [newStory, ...prev]);
    showToast('Story added to Pulse', 'success');
  };

  // Server & Channel Chat Actions
  const sendChatMessage = (content: string, codeSnippet?: { language: string; code: string }, mediaUrl?: string) => {
    if (!content.trim() && !codeSnippet && !mediaUrl) return;

    const newMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      channelId: activeChannelId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorHandle: currentUser.handle,
      authorAvatar: currentUser.avatar,
      authorIsVerified: currentUser.isVerified,
      authorIsVip: currentUser.isVip,
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      codeSnippet,
      mediaUrl,
      reactions: []
    };

    setChatMessages(prev => {
      const channelMsgs = prev[activeChannelId] || [];
      return {
        ...prev,
        [activeChannelId]: [...channelMsgs, newMsg]
      };
    });

    // Optional simulated typing reaction in public server chat after a brief moment
    if (Math.random() > 0.4) {
      setTimeout(() => {
        const simulatedUser = SEED_USERS.find(u => u.id !== currentUser.id) || SEED_USERS[1];
        const replies = [
          'Agreed! The Pearl Luxe theme makes this super readable.',
          'Awesome share, checking out the implementation now.',
          'Subscribed to this channel stream! 🔥',
          'Clean execution, love the obsidian contrast.'
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        
        const autoMsg: ChatMessage = {
          id: 'msg_auto_' + Date.now(),
          channelId: activeChannelId,
          authorId: simulatedUser.id,
          authorName: simulatedUser.name,
          authorHandle: simulatedUser.handle,
          authorAvatar: simulatedUser.avatar,
          authorIsVerified: simulatedUser.isVerified,
          authorIsVip: simulatedUser.isVip,
          content: randomReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reactions: []
        };

        setChatMessages(prev => {
          const channelMsgs = prev[activeChannelId] || [];
          return {
            ...prev,
            [activeChannelId]: [...channelMsgs, autoMsg]
          };
        });
      }, 1800);
    }
  };

  const toggleChatMessageReaction = (channelId: string, messageId: string, emoji: string) => {
    setChatMessages(prev => {
      const msgs = prev[channelId] || [];
      const updated = msgs.map(m => {
        if (m.id === messageId) {
          const existingReactionIndex = m.reactions.findIndex(r => r.emoji === emoji);
          let newReactions = [...m.reactions];

          if (existingReactionIndex >= 0) {
            const rx = newReactions[existingReactionIndex];
            const userHasReacted = rx.users.includes(currentUser.id);
            if (userHasReacted) {
              const updatedUsers = rx.users.filter(u => u !== currentUser.id);
              if (updatedUsers.length === 0) {
                newReactions.splice(existingReactionIndex, 1);
              } else {
                newReactions[existingReactionIndex] = {
                  ...rx,
                  count: rx.count - 1,
                  users: updatedUsers
                };
              }
            } else {
              newReactions[existingReactionIndex] = {
                ...rx,
                count: rx.count + 1,
                users: [...rx.users, currentUser.id]
              };
            }
          } else {
            newReactions.push({
              emoji,
              count: 1,
              users: [currentUser.id]
            });
          }

          return { ...m, reactions: newReactions };
        }
        return m;
      });
      return { ...prev, [channelId]: updated };
    });
  };

  // Direct Messages Actions
  const sendDirectMessage = (threadId: string, content: string, mediaUrl?: string) => {
    if (!content.trim() && !mediaUrl) return;

    const thread = dmThreads.find(t => t.id === threadId);
    if (!thread) return;

    const newDm: DirectMessage = {
      id: 'dm_' + Date.now(),
      threadId,
      senderId: currentUser.id,
      receiverId: thread.participant.id,
      content,
      timestamp: 'Just now',
      mediaUrl,
      status: 'sent'
    };

    setDirectMessages(prev => {
      const currentMsgs = prev[threadId] || [];
      return {
        ...prev,
        [threadId]: [...currentMsgs, newDm]
      };
    });

    setDmThreads(prev => prev.map(t => {
      if (t.id === threadId) {
        return {
          ...t,
          lastMessage: content || 'Sent an attachment',
          lastMessageTime: 'Just now'
        };
      }
      return t;
    }));

    // Simulated Creator Automated Interactive Response
    const participantName = thread.participant.name;
    const participantId = thread.participant.id;

    setTimeout(() => {
      let replyContent = `Thanks for reaching out! Absolutely loved your thoughts on the ${content.slice(0, 20)}...`;
      if (participantId === 'usr_elena') {
        replyContent = `Thanks ${currentUser.name}! I am currently in the Atelier drafting session, but I reviewed your message regarding "${content.slice(0, 25)}..." - looks stunning! Let us review at noon.`;
      } else if (participantId === 'usr_marcus') {
        replyContent = `Hey ${currentUser.name}! That aligns with our benchmark tests. Ready to ship this build!`;
      } else if (participantId === 'usr_maya') {
        replyContent = `Thanks! I am rendering a 4K fluid pass right now, will share the preview link shortly ✨`;
      }

      const replyDm: DirectMessage = {
        id: 'dm_reply_' + Date.now(),
        threadId,
        senderId: participantId,
        receiverId: currentUser.id,
        content: replyContent,
        timestamp: 'Just now',
        status: 'delivered'
      };

      setDirectMessages(prev => {
        const currentMsgs = prev[threadId] || [];
        return {
          ...prev,
          [threadId]: [...currentMsgs, replyDm]
        };
      });

      setDmThreads(prev => prev.map(t => {
        if (t.id === threadId) {
          return {
            ...t,
            lastMessage: replyContent,
            lastMessageTime: 'Just now'
          };
        }
        return t;
      }));

      showToast(`New message from ${participantName}`, 'purple');
    }, 2200);
  };

  const startDmWithUser = (targetUser: User) => {
    let existingThread = dmThreads.find(t => t.participant.id === targetUser.id);
    if (!existingThread) {
      const newThreadId = 'dm_' + targetUser.id;
      existingThread = {
        id: newThreadId,
        participant: targetUser,
        lastMessage: 'Conversation started',
        lastMessageTime: 'Just now',
        unreadCount: 0
      };
      setDmThreads(prev => [existingThread!, ...prev]);
      setDirectMessages(prev => ({ ...prev, [newThreadId]: [] }));
    }
    setActiveDmThreadId(existingThread.id);
    setActiveTab('messages');
  };

  // Reset Data Action
  const resetToDefaultData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_users');
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_current_user_id');
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_authenticated');
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_posts');
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_stories');
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_chat');
    localStorage.removeItem(LOCAL_STORAGE_KEY + '_dms');

    setUsers(SEED_USERS);
    setCurrentUserId('usr_new_1');
    setIsAuthenticated(false);
    setPosts(SEED_POSTS);
    setStories(SEED_STORIES);
    setChatMessages(SEED_CHAT_MESSAGES);
    setDirectMessages(SEED_DIRECT_MESSAGES);
    setDmThreads(SEED_DM_THREADS);
    showToast('Reset application state to clean slate', 'info');
  };

  return (
    <AppContext.Provider value={{
      activeTab,
      setActiveTab,
      activeProfileViewId,
      setActiveProfileViewId,
      searchQuery,
      setSearchQuery,
      toasts,
      showToast,
      removeToast,

      currentUser,
      users,
      isAuthenticated,
      setIsAuthenticated,
      signUp,
      logout,
      addUser,
      switchProfile,
      updateCurrentUserProfile,
      toggleFollowUser,
      isProfileSwitcherOpen,
      setIsProfileSwitcherOpen,
      isInstallModalOpen,
      setIsInstallModalOpen,

      posts,
      addPost,
      toggleLikePost,
      toggleBookmarkPost,
      addCommentToPost,
      toggleLikeComment,
      votePollOption,
      deletePost,
      isPostComposerOpen,
      setIsPostComposerOpen,
      feedFilter,
      setFeedFilter,

      stories,
      addStory,
      activeStoryIndex,
      setActiveStoryIndex,

      servers,
      activeServerId,
      setActiveServerId,
      activeChannelId,
      setActiveChannelId,
      chatMessages,
      sendChatMessage,
      toggleChatMessageReaction,

      dmThreads,
      activeDmThreadId,
      setActiveDmThreadId,
      directMessages,
      sendDirectMessage,
      startDmWithUser,

      trendingTopics,
      resetToDefaultData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
