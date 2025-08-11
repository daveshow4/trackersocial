export interface SocialAccount {
  id: string;
  username: string;
  platform: 'youtube' | 'instagram' | 'tiktok' | 'twitter' | 'threads' | 'reddit';
  creator: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  followers: number;
  followersChange: number;
  followersChangePercent: number;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  url?: string;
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

export interface YouTubeChannel {
  id: string;
  channelId: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  subscriberCount?: number;
  videoCount?: number;
  viewCount?: number;
  customUrl?: string;
  importedAt: string;
  status: 'active' | 'inactive' | 'pending';
  tags: string[];
  notes?: string;
} 