import { User, Story, Post, CommunityServer, ChatMessage, DirectMessageThread, DirectMessage, TrendingTopic } from '../types';

export const SEED_USERS: User[] = [
  {
    id: 'usr_new_1',
    name: 'New Creator',
    handle: 'newcreator',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
    bio: 'Welcome to my profile on Aces Network! Ready to share posts, ideas, and creative work.',
    isVip: true,
    isVerified: true,
    title: 'Aces Creator',
    location: 'Global',
    website: '',
    followersCount: 0,
    followingCount: 0,
    status: 'online',
    statusMessage: 'Building with Aces_made_it ♠️',
    role: 'Creator',
    badges: ['Aces Member']
  },
  {
    id: 'usr_elena',
    name: 'Elena Creative',
    handle: 'elena_creative',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&w=1600&q=80',
    bio: 'Atelier design director. Specializing in UI aesthetic environments, glassmorphism design tokens, and spatial systems.',
    isVip: true,
    isVerified: true,
    title: 'Atelier Director',
    location: 'Paris, FR',
    website: 'https://elena.design',
    followersCount: 1421,
    followingCount: 412,
    status: 'in_atelier',
    statusMessage: 'Designing future HUD tokens 💫',
    role: 'Creator',
    badges: ['Design Master', 'Atelier Founder']
  },
  {
    id: 'usr_marcus',
    name: 'Marcus Fullstack',
    handle: 'marcus_dev',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
    bio: 'Lead Engineer building high-performance Node systems and low-level WebAssembly shader pipelines. Ask me about system designs.',
    isVip: false,
    isVerified: true,
    title: 'Lead Architect',
    location: 'San Francisco, CA',
    website: 'https://marcus.dev',
    followersCount: 891,
    followingCount: 220,
    status: 'online',
    statusMessage: 'Compiling WebAssembly core ⚡',
    role: 'Creator',
    badges: ['Fullstack Guru', 'Code Pilot']
  },
  {
    id: 'usr_maya',
    name: 'Maya Fluid',
    handle: 'maya_render',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80',
    bio: '3D Artist experimenting with liquid physics, real-time particle structures, and high-fidelity raymarching on WebGPU.',
    isVip: true,
    isVerified: false,
    title: '3D Fluid Artist',
    location: 'Tokyo, JP',
    website: 'https://maya.art',
    followersCount: 2450,
    followingCount: 180,
    status: 'away',
    statusMessage: 'Baking a fluid cache pass 🫧',
    role: 'Creator',
    badges: ['Shader Pro', 'Aesthetics Elite']
  },
  {
    id: 'usr_gam_1',
    name: 'Viper Aces',
    handle: 'viper_gaming',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1600&q=80',
    bio: 'Competitive gamer, keyboard modder, and retro design lover. Red gaming neon aesthetics are a lifestyle choice.',
    isVip: false,
    isVerified: true,
    title: 'Pro Gamer',
    location: 'Seoul, KR',
    website: 'https://viper.gg',
    followersCount: 13370,
    followingCount: 95,
    status: 'online',
    statusMessage: 'Queueing lobby match 🎮',
    role: 'Creator',
    badges: ['Viper Leader', 'Aces Gaming champion']
  },
  {
    id: 'usr_gam_2',
    name: 'Onyx Knight',
    handle: 'onyx_knight',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1600&q=80',
    bio: 'Glitch art collector, synthesizer engineer, and retro console hacker.',
    isVip: true,
    isVerified: false,
    title: 'Glitch Artist',
    location: 'Berlin, DE',
    website: '',
    followersCount: 450,
    followingCount: 110,
    status: 'offline',
    statusMessage: 'Modulating LFO waves 🎹',
    role: 'Creator',
    badges: ['Synthesizer Builder']
  },
  {
    id: 'usr_news_1',
    name: 'Chronicle Aces',
    handle: 'chronicle_news',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1600&q=80',
    bio: 'The lead digital reporter and layout specialist covering tech startups, AI breakouts, and future designs.',
    isVip: true,
    isVerified: true,
    title: 'Aces News Editor',
    location: 'London, UK',
    website: 'https://aceschronicle.com',
    followersCount: 8200,
    followingCount: 345,
    status: 'online',
    statusMessage: 'Drafting tech headlines 📰',
    role: 'Editor',
    badges: ['Official Aces Press']
  },
  {
    id: 'usr_read_1',
    name: 'Lumina Reads',
    handle: 'lumina_reads',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?auto=format&fit=crop&w=1600&q=80',
    bio: 'Avid reader, book designer, and creative writing analyst. Green jade color palette advocate.',
    isVip: false,
    isVerified: false,
    title: 'Literary Critic',
    location: 'Boston, MA',
    website: '',
    followersCount: 610,
    followingCount: 152,
    status: 'away',
    statusMessage: 'Reading "Aces of Hearts" 📚',
    role: 'Creator',
    badges: ['Book Ambassador']
  }
];

export const SEED_STORIES: Story[] = [];

export const SEED_POSTS: Post[] = [];

export const SEED_SERVERS: CommunityServer[] = [
  {
    id: 'srv_design',
    name: 'Design Atelier',
    icon: '✨',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    description: 'Sanctuary for UI/UX designers, spatial architects, and aesthetic innovators.',
    memberCount: 1,
    category: 'Creative',
    channels: [
      { id: 'ch_design_general', serverId: 'srv_design', name: 'general-atelier', topic: 'General design discussions & feedback', type: 'chat' },
      { id: 'ch_design_showcase', serverId: 'srv_design', name: 'ui-showcase', topic: 'Share your latest UI/UX mockups and prototypes', type: 'showcase' },
      { id: 'ch_design_announcements', serverId: 'srv_design', name: 'announcements', topic: 'Official updates & community announcements', type: 'announcement' }
    ]
  },
  {
    id: 'srv_tech',
    name: 'Tech & AI Matrix',
    icon: '⚡',
    banner: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    description: 'Artificial intelligence, WebAssembly, and fullstack engineering.',
    memberCount: 1,
    category: 'Engineering',
    channels: [
      { id: 'ch_tech_general', serverId: 'srv_tech', name: 'ai-lounge', topic: 'LLMs, generative models, and code discussions', type: 'chat' },
      { id: 'ch_tech_code', serverId: 'srv_tech', name: 'code-review', topic: 'Post code snippets & architecture queries', type: 'chat' }
    ]
  },
  {
    id: 'srv_gaming',
    name: 'Aces Gaming Server',
    icon: '🎮',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    description: 'The global general server for all gamers. Kept red & glowing for high-performance and gaming vibes.',
    memberCount: 1337,
    category: 'Gaming',
    channels: [
      { id: 'ch_gaming_general', serverId: 'srv_gaming', name: 'lobby-chat', topic: 'General gaming discussion and memes', type: 'chat' },
      { id: 'ch_gaming_news', serverId: 'srv_gaming', name: 'patch-notes', topic: 'Latest game updates, releases, and reviews', type: 'announcement' }
    ]
  },
  {
    id: 'srv_news',
    name: 'Aces News Hub',
    icon: '📰',
    banner: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
    description: 'Real-time feed of the latest updates across world headlines and technology streams.',
    memberCount: 420,
    category: 'Latest News',
    channels: [
      { id: 'ch_news_headlines', serverId: 'srv_news', name: 'live-headlines', topic: 'Hot topics and breaking updates', type: 'chat' },
      { id: 'ch_news_discussion', serverId: 'srv_news', name: 'world-debate', topic: 'Friendly discussions about recent happenings', type: 'chat' }
    ]
  },
  {
    id: 'srv_reading',
    name: 'Aces Reading Nook',
    icon: '📚',
    banner: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?auto=format&fit=crop&w=1200&q=80',
    description: 'A quiet, high-contrast digital sanctuary for literature lovers, book logs, and writing analysis.',
    memberCount: 108,
    category: 'Reading',
    channels: [
      { id: 'ch_reading_general', serverId: 'srv_reading', name: 'reading-nook', topic: 'Book logs, general literature discussion', type: 'chat' },
      { id: 'ch_reading_recommendations', serverId: 'srv_reading', name: 'critiques-and-reviews', topic: 'Share and debate reviews & written creations', type: 'chat' }
    ]
  }
];

export const SEED_CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  ch_gaming_general: [
    {
      id: 'm_g1',
      channelId: 'ch_gaming_general',
      authorId: 'usr_gam_1',
      authorName: 'Viper_Aces',
      authorHandle: 'viper_gaming',
      authorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
      authorIsVerified: true,
      authorIsVip: false,
      content: 'Welcome to the Aces Gaming global server! 🎮 Red alert, gamers! What are we queueing up tonight?',
      timestamp: '03:40 PM',
      reactions: [{ emoji: '🔥', count: 5, users: [] }]
    },
    {
      id: 'm_g2',
      channelId: 'ch_gaming_general',
      authorId: 'usr_gam_2',
      authorName: 'OnyxKnight',
      authorHandle: 'onyx_knight',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      authorIsVerified: false,
      authorIsVip: true,
      content: 'This gaming node setup looks insane with the red glowing theme. Cleanest HUD I\'ve ever used.',
      timestamp: '03:45 PM',
      reactions: [{ emoji: '❤️', count: 3, users: [] }]
    }
  ],
  ch_news_headlines: [
    {
      id: 'm_n1',
      channelId: 'ch_news_headlines',
      authorId: 'usr_news_1',
      authorName: 'Chronicle_Aces',
      authorHandle: 'chronicle_news',
      authorAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=100&q=80',
      authorIsVerified: true,
      authorIsVip: true,
      content: 'Aces News Hub is officially live! 📰 Keeping you updated with the latest in technology, gaming, and world headlines with an electric sky cyan neon flow.',
      timestamp: '02:10 PM',
      reactions: [{ emoji: '👀', count: 4, users: [] }]
    }
  ],
  ch_reading_general: [
    {
      id: 'm_r1',
      channelId: 'ch_reading_general',
      authorId: 'usr_read_1',
      authorName: 'LuminaBook',
      authorHandle: 'lumina_reads',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
      authorIsVerified: true,
      authorIsVip: false,
      content: 'Welcome to the quiet Aces Reading Sanctuary. 📚 Green jade vibes for focus. Post your current reading lists or review notes!',
      timestamp: '01:15 PM',
      reactions: [{ emoji: '🧠', count: 3, users: [] }]
    }
  ]
};

export const SEED_DM_THREADS: DirectMessageThread[] = [];

export const SEED_DIRECT_MESSAGES: Record<string, DirectMessage[]> = {};

export const SEED_TRENDING: TrendingTopic[] = [
  {
    id: 'tr_1',
    name: 'Pearl Luxe Aesthetic',
    tag: '#PearlLuxe',
    postCount: 100,
    category: 'Design & UI',
    isHot: true,
    summary: 'High-contrast dark canvases with subtle metallic luminescence.'
  },
  {
    id: 'tr_2',
    name: 'Spatial Computing HUDs',
    tag: '#SpatialUI',
    postCount: 50,
    category: 'Virtual Reality',
    isHot: true,
    summary: 'Glassmorphism interface tokens for vision environments.'
  },
  {
    id: 'tr_3',
    name: 'WebGPU Shaders',
    tag: '#WebGPU',
    postCount: 80,
    category: 'Creative Coding',
    isHot: true,
    summary: 'Real-time path tracing directly inside browser viewports.'
  }
];
