export interface SocialAccount {
  id: string;
  username: string;
  platform: 'youtube' | 'instagram' | 'tiktok' | 'twitter' | 'threads' | 'reddit';
  creator: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended' | 'banned' | 'disabled';
  statusReason?: string; // Причина изменения статуса
  followers: number;
  followersChange: number;
  followersChangePercent: number;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  url?: string;
  channelId?: string; // ID канала на платформе
  importedFrom?: string; // Откуда импортирован
}

export interface User {
  id: string;
  login: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'viewer';
  token?: string;
  expiresAt?: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface AccountsState {
  accounts: SocialAccount[];
  filteredAccounts: SocialAccount[];
  searchQuery: string;
  sortBy: 'newest' | 'oldest' | 'username' | 'followers';
  filterBy: {
    platform: string[];
    status: string[];
    tags: string[];
  };
  selectedAccounts: string[];
  isLoading: boolean;
  error: string | null;
}

export interface AppState {
  auth: AuthState;
  accounts: AccountsState;
}

// Base interface for all social media channels
export interface BaseSocialChannel {
  id: string;
  platformId: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  importedAt: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended' | 'banned' | 'disabled';
  statusReason?: string; // Причина изменения статуса
  tags: string[];
  notes?: string;
  importedBy?: string; // Кто импортировал
  accountId?: string; // Связанный аккаунт в системе
}

// YouTube specific channel
export interface YouTubeChannel extends BaseSocialChannel {
  platformId: string; // YouTube channel ID
  subscriberCount?: number;
  videoCount?: number;
  viewCount?: number;
  customUrl?: string;
  channelUrl?: string; // URL канала на YouTube
}

// Instagram specific channel
export interface InstagramChannel extends BaseSocialChannel {
  platformId: string; // Instagram username
  followerCount?: number;
  postCount?: number;
  engagementRate?: number;
  verified?: boolean;
}

// Twitter specific channel
export interface TwitterChannel extends BaseSocialChannel {
  platformId: string; // Twitter username
  followerCount?: number;
  tweetCount?: number;
  verified?: boolean;
  location?: string;
}

// TikTok specific channel
export interface TikTokChannel extends BaseSocialChannel {
  platformId: string; // TikTok username
  followerCount?: number;
  videoCount?: number;
  likeCount?: number;
  verified?: boolean;
}

// Union type for all channel types
export type SocialChannel = YouTubeChannel | InstagramChannel | TwitterChannel | TikTokChannel;

// Platform configuration
export interface PlatformConfig {
  id: 'youtube' | 'instagram' | 'twitter' | 'tiktok';
  name: string;
  color: string;
  icon: string;
  searchEnabled: boolean;
  analyticsEnabled: boolean;
}

// Search result interface
export interface SearchResult {
  id: {
    channelId?: string;
    username?: string;
  };
  snippet: {
    title: string;
    description: string;
    thumbnails?: {
      default?: { url: string };
      medium?: { url: string };
      high?: { url: string };
    };
    publishedAt: string;
  };
  platform: 'youtube' | 'instagram' | 'twitter' | 'tiktok';
}

// Analytics interface
export interface ChannelAnalytics {
  channelId: string;
  platform: 'youtube' | 'instagram' | 'twitter' | 'tiktok';
  currentStats: {
    followers: number;
    posts: number;
    views?: number;
    engagement?: number;
  };
  changes24h: {
    followers: number;
    posts: number;
    views?: number;
    engagement?: number;
  };
  changes7d: {
    followers: number;
    posts: number;
    views?: number;
    engagement?: number;
  };
  topContent?: Array<{
    id: string;
    title: string;
    thumbnail?: string;
    views?: number;
    likes?: number;
    publishedAt: string;
  }>;
} 