import { User, Story, Post, CommunityServer, ChatMessage, DirectMessageThread, DirectMessage, TrendingTopic, Follow } from '../types';

// Cleared every bot account and bot profile. Fresh zero-demo state.
export const SEED_USERS: User[] = [];

export const SEED_STORIES: Story[] = [];

export const SEED_POSTS: Post[] = [];

export const SEED_SERVERS: CommunityServer[] = [
  {
    id: 'srv_dev',
    name: 'Developers Hub',
    icon: '💻',
    banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    description: 'Exclusive hub for developers to post code scripts, debug algorithms, and share code snippets.',
    memberCount: 0,
    category: 'Developers',
    channels: [
      { id: 'ch_dev_general', serverId: 'srv_dev', name: 'general-dev', topic: 'Architecture, dev chat, & framework discussions', type: 'chat' },
      { id: 'ch_dev_code', serverId: 'srv_dev', name: 'code-snippets', topic: 'Dedicated block script posting for developers', type: 'chat' },
      { id: 'ch_dev_bugs', serverId: 'srv_dev', name: 'bug-squash', topic: 'Peer debugging and code reviews', type: 'chat' },
      { id: 'ch_dev_showcase', serverId: 'srv_dev', name: 'showcase', topic: 'Demonstrate live scripts and projects', type: 'showcase' }
    ]
  },
  {
    id: 'srv_crypto',
    name: 'Crypto & Trading Guild',
    icon: '🪙',
    banner: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?auto=format&fit=crop&w=1200&q=80',
    description: 'Real-time crypto trading signals, market analysis, and general crypto server chat.',
    memberCount: 0,
    category: 'Crypto',
    channels: [
      { id: 'ch_crypto_signals', serverId: 'srv_crypto', name: 'trading-signals', topic: 'Live BUY/SELL signal posts with TP & SL targets', type: 'chat' },
      { id: 'ch_crypto_general', serverId: 'srv_crypto', name: 'general-crypto', topic: 'General crypto server chat & market discussion', type: 'chat' },
      { id: 'ch_crypto_analysis', serverId: 'srv_crypto', name: 'market-analysis', topic: 'Technical analysis charts & macro insights', type: 'chat' },
      { id: 'ch_crypto_alpha', serverId: 'srv_crypto', name: 'alpha-leaks', topic: 'Early stage projects & ecosystem updates', type: 'announcement' }
    ]
  },
  {
    id: 'srv_gaming',
    name: 'Aces Gaming Server',
    icon: '🎮',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    description: 'The global general server for all gamers. Red & glowing for high-performance esports and lobbies.',
    memberCount: 0,
    category: 'Gaming',
    channels: [
      { id: 'ch_gaming_general', serverId: 'srv_gaming', name: 'lobby-chat', topic: 'General gaming discussion, clips, and squad lobbies', type: 'chat' },
      { id: 'ch_gaming_news', serverId: 'srv_gaming', name: 'patch-notes', topic: 'Latest game updates, releases, and reviews', type: 'announcement' }
    ]
  },
  {
    id: 'srv_reading',
    name: 'Novels & Study Lounge',
    icon: '📖',
    banner: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?auto=format&fit=crop&w=1200&q=80',
    description: 'A sanctuary for studying, reading fun fiction novels, exam notes, and literature reviews.',
    memberCount: 0,
    category: 'Novels & Study',
    channels: [
      { id: 'ch_reading_general', serverId: 'srv_reading', name: 'novel-discussions', topic: 'Fiction, fantasy, sci-fi, & novel recommendations', type: 'chat' },
      { id: 'ch_reading_study', serverId: 'srv_reading', name: 'study-lounge', topic: 'Study sessions, research notes, and academic help', type: 'chat' },
      { id: 'ch_reading_recommendations', serverId: 'srv_reading', name: 'book-reviews', topic: 'Share and debate book reviews & written works', type: 'chat' }
    ]
  },
  {
    id: 'srv_news',
    name: 'Aces News Hub',
    icon: '📰',
    banner: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
    description: 'Real-time feed of the latest updates across world headlines and technology streams.',
    memberCount: 0,
    category: 'Latest News',
    channels: [
      { id: 'ch_news_headlines', serverId: 'srv_news', name: 'live-headlines', topic: 'Hot topics and breaking updates', type: 'chat' },
      { id: 'ch_news_discussion', serverId: 'srv_news', name: 'world-debate', topic: 'Friendly discussions about recent happenings', type: 'chat' }
    ]
  },
  {
    id: 'srv_design',
    name: 'Design Atelier',
    icon: '✨',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    description: 'Sanctuary for UI/UX designers, spatial architects, and aesthetic innovators.',
    memberCount: 0,
    category: 'Creative',
    channels: [
      { id: 'ch_design_general', serverId: 'srv_design', name: 'general-atelier', topic: 'General design discussions & feedback', type: 'chat' },
      { id: 'ch_design_showcase', serverId: 'srv_design', name: 'ui-showcase', topic: 'Share your latest UI/UX mockups and prototypes', type: 'showcase' },
      { id: 'ch_design_announcements', serverId: 'srv_design', name: 'announcements', topic: 'Official updates & community announcements', type: 'announcement' }
    ]
  }
];

// No demo messages
export const SEED_CHAT_MESSAGES: Record<string, ChatMessage[]> = {};

export const SEED_DM_THREADS: DirectMessageThread[] = [];

export const SEED_DIRECT_MESSAGES: Record<string, DirectMessage[]> = {};

export const SEED_TRENDING: TrendingTopic[] = [
  {
    id: 'tr_1',
    name: 'Aces Network',
    tag: '#AcesNetwork',
    postCount: 0,
    category: 'Network',
    isHot: true,
    summary: 'The creative and community network.'
  },
  {
    id: 'tr_2',
    name: 'Design & Code',
    tag: '#DevAtelier',
    postCount: 0,
    category: 'Engineering',
    isHot: true,
    summary: 'Engineering & UI aesthetics.'
  }
];

export const SEED_FOLLOWS: Follow[] = [];
