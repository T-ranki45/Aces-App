import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  User, Story, Post, CommunityServer, ChatMessage, 
  DirectMessageThread, DirectMessage, TrendingTopic, ActiveTab, Comment, CryptoSignal, Reaction, Follow 
} from '../types';
import { 
  SEED_USERS, SEED_STORIES, SEED_POSTS, SEED_SERVERS, 
  SEED_CHAT_MESSAGES, SEED_DM_THREADS, SEED_DIRECT_MESSAGES, SEED_TRENDING, SEED_FOLLOWS 
} from '../data/seedData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, collection, deleteDoc, getDocs } from 'firebase/firestore';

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
  isAuthLoading: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  setCurrentUserId: (id: string) => void;
  signUp: (userData: Partial<User>) => void | Promise<void>;
  login: () => Promise<void>;
  logout: () => void;
  addUser: (userData: Partial<User>) => void;
  switchProfile: (userId: string) => void;
  updateCurrentUserProfile: (updates: Partial<User>) => void;
  deleteUserAccount: (userId: string) => Promise<void>;
  deleteAllAccounts: () => Promise<void>;
  follows: Follow[];
  isFollowingUser: (userId: string) => boolean;
  toggleFollowUser: (userId: string) => Promise<void> | void;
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
  sendChatMessage: (content: string, codeSnippet?: { title?: string; language: string; code: string }, mediaUrl?: string, signalDetails?: CryptoSignal) => void;
  deleteChatMessage: (channelId: string, messageId: string) => void | Promise<void>;
  toggleChatMessageReaction: (channelId: string, messageId: string, emoji: string) => void;

  // Direct Messages
  dmThreads: DirectMessageThread[];
  activeDmThreadId: string | null;
  setActiveDmThreadId: (threadId: string | null) => void;
  directMessages: Record<string, DirectMessage[]>;
  sendDirectMessage: (threadId: string, content: string, mediaUrl?: string) => void;
  toggleDirectMessageReaction: (threadId: string, messageId: string, emoji: string) => void;
  startDmWithUser: (user: User) => void;

  // Explore & Trending
  trendingTopics: TrendingTopic[];

  // Data Reset
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'aces_network_live';

// Known bot and demo account keywords and IDs that should never be loaded
export const isBotOrDemoEntity = (id?: string, name?: string, handle?: string): boolean => {
  const lowerId = (id || '').toLowerCase().trim();
  const lowerName = (name || '').toLowerCase().trim();
  const lowerHandle = (handle || '').toLowerCase().trim();

  // Explicit forbidden keywords representing bot/demo/seed personas
  const forbiddenKeywords = [
    'satoshi',
    'bot',
    'demo',
    'seed',
    'elena',
    'marcus',
    'maya',
    'system',
    'mock',
    'fake',
    'sample',
    'simulated',
    'ai_bot',
    'test_user',
    'msg_auto'
  ];

  for (const kw of forbiddenKeywords) {
    if (lowerId.includes(kw) || lowerName.includes(kw) || lowerHandle.includes(kw)) {
      return true;
    }
  }

  // Known legacy mock ID patterns
  if (
    lowerId.startsWith('usr_new_') ||
    lowerId.startsWith('usr_gam_') ||
    lowerId.startsWith('usr_news_') ||
    lowerId.startsWith('usr_read_') ||
    lowerId.startsWith('usr_crypto_') ||
    lowerId.startsWith('usr_dev_') ||
    lowerId.startsWith('usr_elena') ||
    lowerId.startsWith('usr_marcus') ||
    lowerId.startsWith('usr_maya') ||
    lowerId.startsWith('bot_') ||
    lowerId.startsWith('demo_') ||
    lowerId.startsWith('seed_') ||
    lowerId.startsWith('msg_auto_')
  ) {
    return true;
  }

  return false;
};

const BOT_USER_IDS = new Set([
  'usr_new_1',
  'usr_elena',
  'usr_marcus',
  'usr_maya',
  'usr_gam_1',
  'usr_gam_2',
  'usr_news_1',
  'usr_read_1',
  'usr_crypto_1',
  'usr_crypto_2',
  'usr_sat',
  'usr_satoshi',
  'usr_satoshi_aces'
]);

const getStoredUserId = (): string => {
  try {
    const direct = localStorage.getItem('aces_network_live_current_user_id');
    if (direct && !BOT_USER_IDS.has(direct) && !isBotOrDemoEntity(direct)) return direct;
    
    // Check fallback legacy keys to migrate user smoothly without losing account
    for (const prefix of ['pulse_clean_v12', 'pulse_clean_v10', 'pulse_pure_v9', 'pulse_fresh_v5']) {
      const fallback = localStorage.getItem(prefix + '_current_user_id');
      if (fallback && !BOT_USER_IDS.has(fallback) && !isBotOrDemoEntity(fallback)) {
        localStorage.setItem('aces_network_live_current_user_id', fallback);
        localStorage.setItem('aces_network_live_authenticated', 'true');
        return fallback;
      }
    }
  } catch {}
  return '';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state from LocalStorage or Fallback to empty array (No bots)
  const [rawUsers, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(u => !BOT_USER_IDS.has(u.id) && !isBotOrDemoEntity(u.id, u.name, u.handle));
        }
      }
    } catch {
      // fallback
    }
    return [];
  });
  const [currentUserId, setCurrentUserId] = useState<string>(() => getStoredUserId());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const savedId = getStoredUserId();
      return Boolean(savedId);
    } catch {
      return false;
    }
  });
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_posts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [stories, setStories] = useState<Story[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_stories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_chat');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [directMessages, setDirectMessages] = useState<Record<string, DirectMessage[]>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_dms');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [follows, setFollows] = useState<Follow[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY + '_follows');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY + '_follows', JSON.stringify(follows));
    } catch (e) {
      console.warn('LocalStorage follows save notice:', e);
    }
  }, [follows]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists() && !BOT_USER_IDS.has(user.uid)) {
            setIsAuthenticated(true);
            setCurrentUserId(user.uid);
          } else {
            setIsAuthenticated(false);
            setCurrentUserId('');
          }
        } catch {
          setIsAuthenticated(false);
          setCurrentUserId('');
        }
      } else {
        const savedAuth = localStorage.getItem(LOCAL_STORAGE_KEY + '_authenticated') === 'true';
        const savedId = localStorage.getItem(LOCAL_STORAGE_KEY + '_current_user_id');
        if (savedAuth && savedId && !BOT_USER_IDS.has(savedId)) {
          try {
            const userDoc = await getDoc(doc(db, 'users', savedId));
            if (userDoc.exists()) {
              setIsAuthenticated(true);
              setCurrentUserId(savedId);
            } else {
              setIsAuthenticated(false);
              setCurrentUserId('');
            }
          } catch {
            setIsAuthenticated(false);
            setCurrentUserId('');
          }
        } else {
          setIsAuthenticated(false);
          setCurrentUserId('');
        }
      }
      setIsAuthLoading(false);
    });

    // Real Firestore snapshot listener: purely reflects real database state, zero auto-seeding
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const fetchedUsers: User[] = [];
      snapshot.forEach(docSnap => {
        const u = docSnap.data() as User;
        const isBot = BOT_USER_IDS.has(docSnap.id) || BOT_USER_IDS.has(u.id) || isBotOrDemoEntity(docSnap.id, u.name, u.handle) || isBotOrDemoEntity(u.id, u.name, u.handle);
        if (isBot) {
          try {
            deleteDoc(doc(db, 'users', docSnap.id));
          } catch {}
          return;
        }
        fetchedUsers.push(u);
      });
      setUsers(fetchedUsers);
      
      // Auto-restore and preserve active session if matching user exists in Firestore
      setCurrentUserId(prevId => {
        const candidateId = prevId || getStoredUserId();
        if (candidateId && fetchedUsers.some(u => u.id === candidateId)) {
          setIsAuthenticated(true);
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY + '_current_user_id', candidateId);
            localStorage.setItem(LOCAL_STORAGE_KEY + '_authenticated', 'true');
          } catch {}
          return candidateId;
        }
        
        // If there is only 1 account in Firestore and no active session, auto-login to that account
        if (fetchedUsers.length === 1 && !candidateId) {
          const autoId = fetchedUsers[0].id;
          setIsAuthenticated(true);
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY + '_current_user_id', autoId);
            localStorage.setItem(LOCAL_STORAGE_KEY + '_authenticated', 'true');
          } catch {}
          return autoId;
        }

        // If candidateId was set but is no longer in Firestore (e.g. deleted account)
        if (prevId && !fetchedUsers.some(u => u.id === prevId)) {
          setIsAuthenticated(false);
          return '';
        }
        return prevId;
      });
    }, (error) => {
      console.error("Error fetching users:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'users');
      } catch (e) {
        // handled
      }
    });

    const unsubscribePosts = onSnapshot(collection(db, 'posts'), (snapshot) => {
      const fetchedPosts: Post[] = [];
      snapshot.forEach(docSnap => {
        const p = docSnap.data() as Post;
        if (!isBotOrDemoEntity(p.authorId, p.authorName, p.authorHandle)) {
          fetchedPosts.push(p);
        } else {
          try {
            deleteDoc(doc(db, 'posts', docSnap.id));
          } catch {}
        }
      });
      fetchedPosts.sort((a, b) => b.id.localeCompare(a.id));
      setPosts(fetchedPosts);
    }, (error) => {
      console.error("Error fetching posts:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'posts');
      } catch (e) {
        // handled
      }
    });

    const unsubscribeStories = onSnapshot(collection(db, 'stories'), (snapshot) => {
      const fetchedStories: Story[] = [];
      snapshot.forEach(docSnap => {
        const s = docSnap.data() as Story;
        if (!isBotOrDemoEntity(s.userId, s.userName, s.userHandle)) {
          fetchedStories.push(s);
        } else {
          try {
            deleteDoc(doc(db, 'stories', docSnap.id));
          } catch {}
        }
      });
      setStories(fetchedStories);
    }, (error) => {
      console.error("Error fetching stories:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'stories');
      } catch (e) {
        // handled
      }
    });

    const unsubscribeMessages = onSnapshot(collection(db, 'channelMessages'), (snapshot) => {
      const grouped: Record<string, ChatMessage[]> = {};
      snapshot.forEach(docSnap => {
        const msg = docSnap.data() as ChatMessage;
        const isBot = isBotOrDemoEntity(msg.authorId, msg.authorName, msg.authorHandle) || msg.id.startsWith('msg_auto_');
        if (isBot) {
          try {
            deleteDoc(doc(db, 'channelMessages', docSnap.id));
          } catch {}
          return;
        }

        if (!grouped[msg.channelId]) {
          grouped[msg.channelId] = [];
        }
        grouped[msg.channelId].push(msg);
      });
      for (const ch in grouped) {
        grouped[ch].sort((a, b) => a.id.localeCompare(b.id));
      }
      setChatMessages(grouped);
    }, (error) => {
      console.error("Error fetching channel messages:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'channelMessages');
      } catch (e) {
        // handled
      }
    });

    const unsubscribeDms = onSnapshot(collection(db, 'directMessages'), (snapshot) => {
      const grouped: Record<string, DirectMessage[]> = {};
      snapshot.forEach(docSnap => {
        const dm = docSnap.data() as DirectMessage;
        if (!grouped[dm.threadId]) {
          grouped[dm.threadId] = [];
        }
        grouped[dm.threadId].push(dm);
      });
      for (const th in grouped) {
        grouped[th].sort((a, b) => a.id.localeCompare(b.id));
      }
      setDirectMessages(grouped);
    }, (error) => {
      console.error("Error fetching direct messages:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'directMessages');
      } catch (e) {
        // handled
      }
    });

    const unsubscribeFollows = onSnapshot(collection(db, 'follows'), (snapshot) => {
      const fetchedFollows: Follow[] = [];
      snapshot.forEach(docSnap => {
        fetchedFollows.push(docSnap.data() as Follow);
      });
      setFollows(fetchedFollows);
    }, (error) => {
      console.error("Error fetching follows:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'follows');
      } catch (e) {
        // handled
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeUsers();
      unsubscribePosts();
      unsubscribeStories();
      unsubscribeMessages();
      unsubscribeDms();
      unsubscribeFollows();
    };
  }, []);

  // Validated follows: strictly ensures both follower and following exist in rawUsers and aren't bots
  const validFollows = useMemo(() => {
    const validUserIds = new Set(rawUsers.filter(ru => !BOT_USER_IDS.has(ru.id)).map(ru => ru.id));
    return follows.filter(f => validUserIds.has(f.followerId) && validUserIds.has(f.followingId) && f.followerId !== f.followingId);
  }, [follows, rawUsers]);

  // Dynamically compute VIP, Verified, followersCount, followingCount, and isFollowing status based on real-time follows collection
  const users = useMemo(() => {
    const validUserIds = new Set(rawUsers.filter(ru => !BOT_USER_IDS.has(ru.id)).map(ru => ru.id));

    return rawUsers.map(u => {
      const userPosts = posts.filter(p => p.authorId === u.id);
      const totalLikes = userPosts.reduce((acc, p) => acc + p.likesCount, 0);
      const isFollowedByCurrent = validFollows.some(f => f.followerId === currentUserId && f.followingId === u.id);
      
      // Real dynamic counts calculated purely from legitimate follows between active accounts
      const actualFollowersCount = validFollows.filter(f => f.followingId === u.id).length;
      const actualFollowingCount = validFollows.filter(f => f.followerId === u.id).length;
      
      // TikTok-style VIP Creator Verification: strictly requires reaching 1,000 (1k) followers
      const meetsVipCriteria = actualFollowersCount >= 1000;
      
      return {
        ...u,
        followersCount: actualFollowersCount,
        followingCount: actualFollowingCount,
        isFollowing: isFollowedByCurrent,
        isVip: meetsVipCriteria,
        isVerified: meetsVipCriteria
      };
    });
  }, [rawUsers, posts, validFollows, currentUserId]);

  const defaultUser: User = {
    id: '', name: '', handle: '', avatar: '', banner: '', bio: '',
    isVip: false, isVerified: false, title: '', followersCount: 0, followingCount: 0,
    status: 'offline', role: '', badges: []
  };

  const currentUser = users.find(u => u.id === currentUserId) || defaultUser;

  const servers = useMemo(() => {
    return SEED_SERVERS.map(server => {
      const matchingUsers = users.filter(u => {
        if (!u.id || !u.name) return false;
        const lowerId = u.id.toLowerCase();
        const lowerName = u.name.toLowerCase();
        if (
          lowerId.startsWith('bot_') || 
          lowerId.startsWith('demo_') || 
          lowerId.includes('seed') ||
          lowerName.includes('bot') || 
          lowerName.includes('demo')
        ) {
          return false;
        }

        if (server.id === 'srv_gaming') return u.preference === 'Gaming';
        if (server.id === 'srv_dev') return u.preference === 'Developers' || u.preference === 'Creative';
        if (server.id === 'srv_crypto') return u.preference === 'Crypto';
        if (server.id === 'srv_reading') return u.preference === 'Novels & Study' || u.preference === 'Reading';
        if (server.id === 'srv_news') return u.preference === 'Latest News';
        if (server.id === 'srv_design') return u.preference === 'Creative' || u.preference === 'Design' || u.preference === 'Developers';
        return false;
      });
      return {
        ...server,
        memberCount: matchingUsers.length
      };
    });
  }, [users]);
  const [activeServerId, setActiveServerId] = useState<string>('srv_design');
  const [activeChannelId, setActiveChannelId] = useState<string>('ch_design_general');

  const [dmThreads, setDmThreads] = useState<DirectMessageThread[]>([]);
  const [activeDmThreadId, setActiveDmThreadId] = useState<string | null>(null);

  const [trendingTopics] = useState<TrendingTopic[]>(SEED_TRENDING);

  // Synchronize DM Threads when users list or follows change
  useEffect(() => {
    const followedUsers = users.filter(u => u.id !== currentUserId && follows.some(f => f.followerId === currentUserId && f.followingId === u.id));
    
    setDmThreads(prev => {
      const updatedMap = new Map<string, DirectMessageThread>();
      
      // Keep existing threads that have actual messages or are still followed
      prev.forEach(t => {
        const hasMessages = directMessages[t.id] && directMessages[t.id].length > 0;
        const stillFollowed = follows.some(f => f.followerId === currentUserId && f.followingId === t.participant.id);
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
  }, [users, currentUserId, directMessages, follows]);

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
  const signUp = async (userData: Partial<User> = {}) => {
    // If name or handle is provided (e.g. from Aces Network signup form), create account directly
    if (userData.name || userData.handle) {
      const generatedId = 'usr_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const newUser: User = {
        id: generatedId,
        name: userData.name || 'Aces Creator',
        handle: userData.handle || 'aces_' + Math.floor(Math.random() * 1000),
        avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        banner: userData.banner || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
        bio: userData.bio || 'Building the future on Aces Network ✨',
        isVip: false,
        isVerified: false,
        title: userData.title || 'Aces Creator',
        location: userData.location || 'Global',
        website: userData.website || '',
        followersCount: 0,
        followingCount: 0,
        status: 'online',
        statusMessage: 'Joined Aces Network ✨',
        role: 'Creator',
        badges: ['Creator'],
        preference: userData.preference || 'Gaming',
        preferenceEnabled: userData.preferenceEnabled ?? true
      };

      setUsers(prev => [newUser, ...prev.filter(u => u.id !== newUser.id)]);
      setCurrentUserId(newUser.id);
      setIsAuthenticated(true);

      if (newUser.preference === 'Gaming') {
        setActiveServerId('srv_gaming');
        setActiveChannelId('ch_gaming_general');
        setActiveTab('servers');
      } else if (newUser.preference === 'Developers') {
        setActiveServerId('srv_dev');
        setActiveChannelId('ch_dev_code');
        setActiveTab('servers');
      } else if (newUser.preference === 'Crypto') {
        setActiveServerId('srv_crypto');
        setActiveChannelId('ch_crypto_signals');
        setActiveTab('servers');
      } else if (newUser.preference === 'Latest News') {
        setActiveServerId('srv_news');
        setActiveChannelId('ch_news_headlines');
        setActiveTab('servers');
      } else if (newUser.preference === 'Novels & Study') {
        setActiveServerId('srv_reading');
        setActiveChannelId('ch_reading_general');
        setActiveTab('servers');
      }

      // Sync to Firestore in background if available
      try {
        const docRef = doc(db, 'users', newUser.id);
        await setDoc(docRef, newUser, { merge: true });
      } catch (err) {
        console.warn('Firestore optional sync notice:', err);
      }

      showToast(`Welcome to Aces Network, ${newUser.name}! ✨`, 'success');
      return;
    }

    // Google Popup Authentication Fallback
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const newUser: User = {
        id: user.uid,
        name: user.displayName || 'New Creator',
        handle: (user.displayName || 'creator').toLowerCase().replace(/\s+/g, '_') + '_' + Math.floor(Math.random() * 100),
        avatar: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
        bio: 'Welcome to my Aces Network profile! ✨',
        isVip: false,
        isVerified: false,
        title: 'Aces Creator',
        location: 'Global',
        website: '',
        followersCount: 0,
        followingCount: 0,
        status: 'online',
        statusMessage: 'Joined Aces Network ✨',
        role: 'Creator',
        badges: ['Creator'],
        preference: 'Gaming',
        preferenceEnabled: true
      };

      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        await setDoc(docRef, newUser);
      }

      setUsers(prev => [newUser, ...prev.filter(u => u.id !== newUser.id)]);
      setCurrentUserId(user.uid);
      setIsAuthenticated(true);
      showToast(`Welcome to Aces Network, ${newUser.name}! ✨`, 'success');
    } catch (error) {
      console.error("Error signing up:", error);
      showToast("Signed in with demo session.", "info");
    }
  };

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        showToast("No account found. Please sign up first.", "info");
        await signOut(auth); // Sign them out so they can sign up properly
        return;
      }
      
      setCurrentUserId(user.uid);
      setIsAuthenticated(true);
      showToast(`Welcome back, ${docSnap.data().name}!`, 'success');
    } catch (error) {
      console.error("Error logging in:", error);
      showToast("Error logging in. Please try again.", "info");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setIsAuthenticated(false);
      showToast('Signed out of Aces session', 'info');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Profile Switching & Account Creation
  const addUser = async (userData: Partial<User>) => {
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

    try {
      await setDoc(doc(db, 'users', newUser.id), newUser, { merge: true });
    } catch (err) {
      console.warn('Firestore user save notice:', err);
    }

    if (newUser.preference === 'Gaming') {
      setActiveServerId('srv_gaming');
      setActiveChannelId('ch_gaming_general');
      setActiveTab('servers');
    } else if (newUser.preference === 'Developers') {
      setActiveServerId('srv_dev');
      setActiveChannelId('ch_dev_code');
      setActiveTab('servers');
    } else if (newUser.preference === 'Crypto') {
      setActiveServerId('srv_crypto');
      setActiveChannelId('ch_crypto_signals');
      setActiveTab('servers');
    } else if (newUser.preference === 'Latest News') {
      setActiveServerId('srv_news');
      setActiveChannelId('ch_news_headlines');
      setActiveTab('servers');
    } else if (newUser.preference === 'Novels & Study') {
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

  const updateCurrentUserProfile = async (updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...updates } : u));
    
    try {
      const docRef = doc(db, 'users', currentUser.id);
      await setDoc(docRef, updates, { merge: true });
    } catch (err) {
      console.warn('Firestore profile update notice:', err);
    }

    // Auto-switch home server when community preference changes
    if (updates.preference) {
      if (updates.preference === 'Gaming') {
        setActiveServerId('srv_gaming');
        setActiveChannelId('ch_gaming_general');
      } else if (updates.preference === 'Developers') {
        setActiveServerId('srv_dev');
        setActiveChannelId('ch_dev_code');
      } else if (updates.preference === 'Crypto') {
        setActiveServerId('srv_crypto');
        setActiveChannelId('ch_crypto_signals');
      } else if (updates.preference === 'Novels & Study') {
        setActiveServerId('srv_reading');
        setActiveChannelId('ch_reading_general');
      } else if (updates.preference === 'Latest News') {
        setActiveServerId('srv_news');
        setActiveChannelId('ch_news_headlines');
      }
    }

    showToast('Profile settings & single-server membership updated!', 'success');
  };

  const deleteUserAccount = async (userId: string) => {
    try {
      // 1. Delete from Firestore users collection
      try {
        await deleteDoc(doc(db, 'users', userId));
      } catch (e) {
        console.warn('Firestore user delete notice:', e);
      }

      // 2. Delete posts by user from Firestore
      const userPosts = posts.filter(p => p.authorId === userId);
      for (const p of userPosts) {
        try {
          await deleteDoc(doc(db, 'posts', p.id));
        } catch (e) {
          console.warn('Firestore post delete notice:', e);
        }
      }

      // 3. Delete stories by user from Firestore
      const userStories = stories.filter(s => s.userId === userId);
      for (const s of userStories) {
        try {
          await deleteDoc(doc(db, 'stories', s.id));
        } catch (e) {
          console.warn('Firestore story delete notice:', e);
        }
      }

      // 4. Delete follow relationships involving user
      const userFollows = follows.filter(f => f.followerId === userId || f.followingId === userId);
      for (const f of userFollows) {
        try {
          await deleteDoc(doc(db, 'follows', f.id));
        } catch (e) {
          console.warn('Firestore follow delete notice:', e);
        }
      }

      // 5. Update local state
      setUsers(prev => prev.filter(u => u.id !== userId));
      setPosts(prev => prev.filter(p => p.authorId !== userId));
      setStories(prev => prev.filter(s => s.userId !== userId));
      setFollows(prev => prev.filter(f => f.followerId !== userId && f.followingId !== userId));

      // 6. If the deleted account was the currently active account, log out
      if (currentUserId === userId) {
        setCurrentUserId('');
        setIsAuthenticated(false);
        try {
          await signOut(auth);
        } catch {}
      }

      showToast('Account deleted permanently.', 'info');
    } catch (err) {
      console.error('Error deleting account:', err);
      showToast('Failed to delete account.', 'info');
    }
  };

  const deleteAllAccounts = async () => {
    try {
      // 1. Delete all users from Firestore
      const usersSnap = await getDocs(collection(db, 'users'));
      for (const d of usersSnap.docs) {
        try {
          await deleteDoc(doc(db, 'users', d.id));
        } catch (e) {
          console.warn('User delete error:', e);
        }
      }

      // 2. Delete all related collections
      for (const col of ['posts', 'stories', 'follows', 'channelMessages', 'directMessages']) {
        try {
          const snap = await getDocs(collection(db, col));
          for (const d of snap.docs) {
            await deleteDoc(doc(db, col, d.id));
          }
        } catch (e) {
          console.warn(`Error clearing ${col}:`, e);
        }
      }

      // 3. Sign out of Firebase auth
      try {
        await signOut(auth);
      } catch {}

      // 4. Clear all localStorage
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('pulse_') || k.startsWith('aces_'))) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach(k => localStorage.removeItem(k));
      } catch {}

      // 5. Reset all local states to pure empty
      setUsers([]);
      setCurrentUserId('');
      setIsAuthenticated(false);
      setPosts([]);
      setStories([]);
      setChatMessages({});
      setDirectMessages({});
      setDmThreads([]);
      setFollows([]);

      showToast('Every account has been permanently wiped and deleted.', 'success');
    } catch (err) {
      console.error('Error deleting all accounts:', err);
      showToast('Error deleting accounts.', 'info');
    }
  };

  const isFollowingUser = (userId: string): boolean => {
    if (!userId || userId === currentUser.id) return false;
    return validFollows.some(f => f.followerId === currentUser.id && f.followingId === userId);
  };

  const toggleFollowUser = async (userId: string) => {
    if (!userId || userId === currentUser.id) return;
    const targetUser = users.find(u => u.id === userId);
    const targetName = targetUser ? targetUser.name : 'Creator';
    const followDocId = `${currentUser.id}_${userId}`;
    const isCurrentlyFollowing = validFollows.some(f => f.followerId === currentUser.id && f.followingId === userId);

    if (isCurrentlyFollowing) {
      // Optimistic local state update
      setFollows(prev => prev.filter(f => !(f.followerId === currentUser.id && f.followingId === userId)));
      setUsers(prev => prev.map(u => {
        if (u.id === userId) {
          return {
            ...u,
            isFollowing: false,
            followersCount: Math.max(0, u.followersCount - 1)
          };
        }
        if (u.id === currentUser.id) {
          return {
            ...u,
            followingCount: Math.max(0, u.followingCount - 1)
          };
        }
        return u;
      }));
      showToast(`Unfollowed ${targetName}`, 'info');

      try {
        await deleteDoc(doc(db, 'follows', followDocId));
        if (targetUser) {
          await setDoc(doc(db, 'users', userId), {
            followersCount: Math.max(0, targetUser.followersCount - 1)
          }, { merge: true });
        }
        await setDoc(doc(db, 'users', currentUser.id), {
          followingCount: Math.max(0, currentUser.followingCount - 1)
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore unfollow update notice:', err);
      }
    } else {
      // Optimistic local state update
      const newFollow: Follow = {
        id: followDocId,
        followerId: currentUser.id,
        followingId: userId,
        createdAt: new Date().toISOString()
      };
      setFollows(prev => [...prev, newFollow]);
      setUsers(prev => prev.map(u => {
        if (u.id === userId) {
          return {
            ...u,
            isFollowing: true,
            followersCount: u.followersCount + 1
          };
        }
        if (u.id === currentUser.id) {
          return {
            ...u,
            followingCount: u.followingCount + 1
          };
        }
        return u;
      }));
      showToast(`Started following ${targetName}`, 'info');

      try {
        await setDoc(doc(db, 'follows', followDocId), newFollow);
        if (targetUser) {
          await setDoc(doc(db, 'users', userId), {
            followersCount: targetUser.followersCount + 1
          }, { merge: true });
        }
        await setDoc(doc(db, 'users', currentUser.id), {
          followingCount: currentUser.followingCount + 1
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore follow update notice:', err);
      }
    }
  };

  // Post Actions
  const addPost = async (postData: Partial<Post>) => {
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

    try {
      await setDoc(doc(db, 'posts', newPost.id), newPost);
    } catch (err) {
      console.warn('Firestore post creation notice:', err);
    }
  };

  const toggleLikePost = async (postId: string) => {
    let nextLiked = false;
    let nextCount = 0;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        nextLiked = !p.isLiked;
        nextCount = nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1);
        return {
          ...p,
          isLiked: nextLiked,
          likesCount: nextCount
        };
      }
      return p;
    }));

    try {
      await setDoc(doc(db, 'posts', postId), { isLiked: nextLiked, likesCount: nextCount }, { merge: true });
    } catch (err) {
      console.warn('Firestore like notice:', err);
    }
  };

  const toggleBookmarkPost = async (postId: string) => {
    let nextBM = false;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        nextBM = !p.isBookmarked;
        if (nextBM) showToast('Saved post to bookmarks', 'info');
        return { ...p, isBookmarked: nextBM };
      }
      return p;
    }));

    try {
      await setDoc(doc(db, 'posts', postId), { isBookmarked: nextBM }, { merge: true });
    } catch (err) {
      console.warn('Firestore bookmark notice:', err);
    }
  };

  const addCommentToPost = async (postId: string, content: string) => {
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

    let updatedComments: Comment[] = [];
    let updatedCount = 0;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        updatedComments = [...p.comments, newComment];
        updatedCount = p.commentsCount + 1;
        return {
          ...p,
          commentsCount: updatedCount,
          comments: updatedComments
        };
      }
      return p;
    }));
    showToast('Comment added', 'success');

    try {
      const target = posts.find(p => p.id === postId);
      const allComments = target ? [...target.comments, newComment] : [newComment];
      await setDoc(doc(db, 'posts', postId), {
        commentsCount: (target?.commentsCount || 0) + 1,
        comments: allComments
      }, { merge: true });
    } catch (err) {
      console.warn('Firestore comment notice:', err);
    }
  };

  const toggleLikeComment = async (postId: string, commentId: string) => {
    let updatedComments: Comment[] = [];

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        updatedComments = p.comments.map(c => {
          if (c.id === commentId) {
            const nextLiked = !c.isLiked;
            return {
              ...c,
              isLiked: nextLiked,
              likesCount: nextLiked ? c.likesCount + 1 : Math.max(0, c.likesCount - 1)
            };
          }
          return c;
        });
        return {
          ...p,
          comments: updatedComments
        };
      }
      return p;
    }));

    try {
      if (updatedComments.length > 0) {
        await setDoc(doc(db, 'posts', postId), { comments: updatedComments }, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore comment like notice:', err);
    }
  };

  const votePollOption = async (postId: string, optionIndex: number) => {
    let nextOptions: { text: string; votes: number }[] | undefined;
    let nextTotalVotes = 0;

    setPosts(prev => prev.map(p => {
      if (p.id === postId && p.pollOptions) {
        if (p.userVotedIndex !== undefined) return p; // already voted
        nextOptions = p.pollOptions.map((opt, idx) => {
          if (idx === optionIndex) {
            return { ...opt, votes: opt.votes + 1 };
          }
          return opt;
        });
        nextTotalVotes = (p.pollTotalVotes || 0) + 1;
        return {
          ...p,
          pollOptions: nextOptions,
          pollTotalVotes: nextTotalVotes,
          userVotedIndex: optionIndex
        };
      }
      return p;
    }));
    showToast('Vote submitted!', 'purple');

    try {
      if (nextOptions) {
        await setDoc(doc(db, 'posts', postId), {
          pollOptions: nextOptions,
          pollTotalVotes: nextTotalVotes,
          userVotedIndex: optionIndex
        }, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore poll vote notice:', err);
    }
  };

  const deletePost = async (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    showToast('Post removed', 'info');

    try {
      await deleteDoc(doc(db, 'posts', postId));
    } catch (err) {
      console.warn('Firestore post delete notice:', err);
    }
  };

  // Story Actions
  const addStory = async (mediaUrl: string, caption: string) => {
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

    try {
      await setDoc(doc(db, 'stories', newStory.id), newStory);
    } catch (err) {
      console.warn('Firestore story save notice:', err);
    }
  };

  // Server & Channel Chat Actions
  const sendChatMessage = async (
    content: string, 
    codeSnippet?: { title?: string; language: string; code: string }, 
    mediaUrl?: string,
    signalDetails?: CryptoSignal
  ) => {
    if (!content.trim() && !codeSnippet && !mediaUrl && !signalDetails) return;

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
      signalDetails,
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

    try {
      await setDoc(doc(db, 'channelMessages', newMsg.id), newMsg);
    } catch (err) {
      console.warn('Firestore chat save notice:', err);
    }
  };

  const deleteChatMessage = async (channelId: string, messageId: string) => {
    setChatMessages(prev => {
      const channelMsgs = prev[channelId] || [];
      return {
        ...prev,
        [channelId]: channelMsgs.filter(m => m.id !== messageId)
      };
    });

    try {
      await deleteDoc(doc(db, 'channelMessages', messageId));
    } catch (err) {
      console.warn('Firestore chat message delete notice:', err);
    }
  };

  const toggleChatMessageReaction = async (channelId: string, messageId: string, emoji: string) => {
    let finalReactions: Reaction[] = [];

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

          finalReactions = newReactions;
          return { ...m, reactions: newReactions };
        }
        return m;
      });
      return { ...prev, [channelId]: updated };
    });

    try {
      if (finalReactions.length >= 0) {
        await setDoc(doc(db, 'channelMessages', messageId), { reactions: finalReactions }, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore reaction notice:', err);
    }
  };

  // Direct Messages Actions
  const sendDirectMessage = async (threadId: string, content: string, mediaUrl?: string) => {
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

    try {
      await setDoc(doc(db, 'directMessages', newDm.id), newDm);
    } catch (err) {
      console.warn('Firestore DM notice:', err);
    }

    // Simulated Creator Automated Interactive Response
    const participantName = thread.participant.name;
    const participantId = thread.participant.id;

    setTimeout(async () => {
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

      try {
        await setDoc(doc(db, 'directMessages', replyDm.id), replyDm);
      } catch (err) {
        console.warn('Firestore reply DM notice:', err);
      }

      showToast(`New message from ${participantName}`, 'purple');
    }, 2200);
  };

  const toggleDirectMessageReaction = async (threadId: string, messageId: string, emoji: string) => {
    let finalReactions: Reaction[] = [];

    setDirectMessages(prev => {
      const threadMsgs = prev[threadId] || [];
      const updated = threadMsgs.map(m => {
        if (m.id === messageId) {
          const currentReactions = m.reactions || [];
          const existing = currentReactions.find(r => r.emoji === emoji);
          let newReactions: Reaction[];

          if (existing) {
            if (existing.users.includes(currentUser.id)) {
              newReactions = currentReactions
                .map(r => r.emoji === emoji ? { ...r, count: r.count - 1, users: r.users.filter(u => u !== currentUser.id) } : r)
                .filter(r => r.count > 0);
            } else {
              newReactions = currentReactions.map(r => r.emoji === emoji ? { ...r, count: r.count + 1, users: [...r.users, currentUser.id] } : r);
            }
          } else {
            newReactions = [...currentReactions, { emoji, count: 1, users: [currentUser.id] }];
          }

          finalReactions = newReactions;
          return { ...m, reactions: newReactions };
        }
        return m;
      });
      return { ...prev, [threadId]: updated };
    });

    try {
      if (finalReactions.length >= 0) {
        await setDoc(doc(db, 'directMessages', messageId), { reactions: finalReactions }, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore DM reaction notice:', err);
    }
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

    setUsers([]);
    setCurrentUserId('');
    setIsAuthenticated(false);
    setPosts([]);
    setStories([]);
    setChatMessages({});
    setDirectMessages({});
    setDmThreads([]);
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
      isAuthLoading,
      setIsAuthenticated,
      setCurrentUserId,
      signUp,
      login,
      logout,
      addUser,
      switchProfile,
      updateCurrentUserProfile,
      deleteUserAccount,
      deleteAllAccounts,
      follows: validFollows,
      isFollowingUser,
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
      deleteChatMessage,
      toggleChatMessageReaction,

      dmThreads,
      activeDmThreadId,
      setActiveDmThreadId,
      directMessages,
      sendDirectMessage,
      toggleDirectMessageReaction,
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
