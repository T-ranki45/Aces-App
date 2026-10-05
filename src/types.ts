export type UserStatus = 'online' | 'in_atelier' | 'away' | 'offline';

export interface CryptoSignal {
  pair: string;
  type: 'LONG' | 'SHORT';
  entryPrice: string;
  targetPrice: string;
  stopLoss: string;
  leverage?: string;
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  handle: string;
  email?: string;
  isEmailVerified?: boolean;
  avatar: string;
  banner: string;
  bio: string;
  isVip: boolean;
  isVerified: boolean;
  title: string;
  location?: string;
  website?: string;
  github?: string;
  twitter?: string;
  discord?: string;
  pronouns?: string;
  themeColor?: string;
  followersCount: number;
  followingCount: number;
  status: UserStatus;
  statusMessage?: string;
  role: string;
  badges: string[];
  preference?: 'Gaming' | 'Latest News' | 'Novels & Study' | 'Developers' | 'Crypto' | null;
  preferenceEnabled?: boolean;
  preferenceJoinedAt?: string;
  isFollowing?: boolean;
  simulatedLikes?: number;
}

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  userIsVerified: boolean;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string;
  timestamp: string;
  isUnread: boolean;
  viewsCount: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorIsVerified: boolean;
  content: string;
  timestamp: string;
  likesCount: number;
  isLiked: boolean;
}

export interface PollOption {
  text: string;
  votes: number;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorIsVerified: boolean;
  authorIsVip: boolean;
  authorTitle: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'poll' | 'code';
  codeSnippet?: {
    language: string;
    code: string;
  };
  pollOptions?: PollOption[];
  pollTotalVotes?: number;
  userVotedIndex?: number;
  tags: string[];
  timestamp: string;
  likesCount: number;
  isLiked: boolean;
  commentsCount: number;
  comments: Comment[];
  sharesCount: number;
  isBookmarked: boolean;
  category: string;
}

export interface CommunityChannel {
  id: string;
  serverId: string;
  name: string;
  topic: string;
  type: 'chat' | 'announcement' | 'showcase';
  unreadCount?: number;
}

export interface CommunityServer {
  id: string;
  name: string;
  icon: string;
  banner: string;
  description: string;
  memberCount: number;
  category: string;
  channels: CommunityChannel[];
}

export interface Reaction {
  emoji: string;
  count: number;
  users: string[]; // user ids
}

export interface ChatMessage {
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorIsVerified: boolean;
  authorIsVip: boolean;
  content: string;
  timestamp: string;
  codeSnippet?: {
    title?: string;
    language: string;
    code: string;
  };
  signalDetails?: CryptoSignal;
  mediaUrl?: string;
  reactions: Reaction[];
}

export interface DirectMessageThread {
  id: string;
  participant: User;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface DirectMessage {
  id: string;
  threadId: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  mediaUrl?: string;
  status: 'sent' | 'delivered' | 'read';
  reactions?: Reaction[];
}

export interface TrendingTopic {
  id: string;
  name: string;
  tag: string;
  postCount: number;
  category: string;
  isHot: boolean;
  summary: string;
}

export type ActiveTab = 'home' | 'servers' | 'explore' | 'messages' | 'profile';
