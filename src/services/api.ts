import { SocialAccount, User } from '../types';

// Имитация API задержки
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Моковые данные для аккаунтов
const mockAccounts: SocialAccount[] = [
  {
    id: '1',
    username: 'angelxx',
    platform: 'youtube',
    creator: 'Ангелина',
    status: 'active',
    followers: 17984,
    followersChange: -14,
    followersChangePercent: -0.08,
    tags: ['красота', 'стиль', 'мода'],
    notes: 'Популярный блогер о красоте и стиле',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T15:30:00Z',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    url: 'https://youtube.com/@angelxx'
  },
  {
    id: '2',
    username: 'techguru',
    platform: 'youtube',
    creator: 'Михаил',
    status: 'active',
    followers: 45230,
    followersChange: 156,
    followersChangePercent: 0.35,
    tags: ['технологии', 'обзоры', 'гаджеты'],
    notes: 'Технический блогер, обзоры гаджетов',
    createdAt: '2024-01-10T12:00:00Z',
    updatedAt: '2024-01-21T09:15:00Z',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    url: 'https://youtube.com/@techguru'
  },
  {
    id: '3',
    username: 'cookmaster',
    platform: 'instagram',
    creator: 'Елена',
    status: 'active',
    followers: 12850,
    followersChange: 89,
    followersChangePercent: 0.70,
    tags: ['кулинария', 'рецепты', 'еда'],
    notes: 'Кулинарный блогер, простые рецепты',
    createdAt: '2024-01-12T14:00:00Z',
    updatedAt: '2024-01-19T16:45:00Z',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    url: 'https://instagram.com/cookmaster'
  },
  {
    id: '4',
    username: 'fitnesspro',
    platform: 'tiktok',
    creator: 'Александр',
    status: 'active',
    followers: 67890,
    followersChange: 234,
    followersChangePercent: 0.35,
    tags: ['фитнес', 'спорт', 'здоровье'],
    notes: 'Фитнес-тренер, короткие тренировки',
    createdAt: '2024-01-08T08:00:00Z',
    updatedAt: '2024-01-22T11:20:00Z',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    url: 'https://tiktok.com/@fitnesspro'
  },
  {
    id: '5',
    username: 'travelblog',
    platform: 'instagram',
    creator: 'Мария',
    status: 'inactive',
    followers: 34560,
    followersChange: -45,
    followersChangePercent: -0.13,
    tags: ['путешествия', 'фото', 'природа'],
    notes: 'Путешественница, красивые места',
    createdAt: '2024-01-05T16:00:00Z',
    updatedAt: '2024-01-18T13:10:00Z',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    url: 'https://instagram.com/travelblog'
  }
];

// Моковые пользователи
const mockUsers: User[] = [
  {
    id: '1',
    login: 'admin@example.com',
    name: 'Администратор',
    email: 'admin@example.com',
    role: 'admin'
  },
  {
    id: '2',
    login: 'manager@example.com',
    name: 'Менеджер',
    email: 'manager@example.com',
    role: 'manager'
  },
  {
    id: '3',
    login: 'viewer@example.com',
    name: 'Наблюдатель',
    email: 'viewer@example.com',
    role: 'viewer'
  }
];

// API для аутентификации
export const authAPI = {
  async login(login: string, password: string): Promise<User> {
    await delay(1000);
    
    const user = mockUsers.find(u => u.login === login);
    if (!user) {
      throw new Error('Неверный логин или пароль');
    }
    
    // В реальном приложении здесь была бы проверка пароля
    if (password !== 'password') {
      throw new Error('Неверный логин или пароль');
    }
    
    return {
      ...user,
      token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 часа
    };
  },

  async logout(): Promise<void> {
    await delay(500);
    // В реальном приложении здесь был бы вызов API для инвалидации токена
  }
};

// API для аккаунтов
export const accountsAPI = {
  async getAccounts(): Promise<SocialAccount[]> {
    await delay(800);
    return [...mockAccounts];
  },

  async addAccount(account: Omit<SocialAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<SocialAccount> {
    await delay(1000);
    
    const newAccount: SocialAccount = {
      ...account,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    mockAccounts.push(newAccount);
    return newAccount;
  },

  async updateAccount(id: string, updates: Partial<SocialAccount>): Promise<SocialAccount> {
    await delay(800);
    
    const index = mockAccounts.findIndex(acc => acc.id === id);
    if (index === -1) {
      throw new Error('Аккаунт не найден');
    }
    
    const updatedAccount = {
      ...mockAccounts[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    mockAccounts[index] = updatedAccount;
    return updatedAccount;
  },

  async deleteAccount(id: string): Promise<void> {
    await delay(600);
    
    const index = mockAccounts.findIndex(acc => acc.id === id);
    if (index === -1) {
      throw new Error('Аккаунт не найден');
    }
    
    mockAccounts.splice(index, 1);
  },

  async getAccountStats(id: string): Promise<{
    followers: number;
    followersChange: number;
    followersChangePercent: number;
    views: number;
    likes: number;
    comments: number;
  }> {
    await delay(500);
    
    const account = mockAccounts.find(acc => acc.id === id);
    if (!account) {
      throw new Error('Аккаунт не найден');
    }
    
    // Имитация статистики
    return {
      followers: account.followers,
      followersChange: account.followersChange,
      followersChangePercent: account.followersChangePercent,
      views: Math.floor(account.followers * 2.5),
      likes: Math.floor(account.followers * 0.8),
      comments: Math.floor(account.followers * 0.1)
    };
  }
};

// API для аналитики
export const analyticsAPI = {
  async getPlatformStats(): Promise<{
    platform: string;
    totalAccounts: number;
    totalFollowers: number;
    averageGrowth: number;
  }[]> {
    await delay(1000);
    
    const platformStats = new Map<string, {
      totalAccounts: number;
      totalFollowers: number;
      totalGrowth: number;
    }>();
    
    mockAccounts.forEach(account => {
      const current = platformStats.get(account.platform) || {
        totalAccounts: 0,
        totalFollowers: 0,
        totalGrowth: 0
      };
      
      platformStats.set(account.platform, {
        totalAccounts: current.totalAccounts + 1,
        totalFollowers: current.totalFollowers + account.followers,
        totalGrowth: current.totalGrowth + account.followersChangePercent
      });
    });
    
    return Array.from(platformStats.entries()).map(([platform, stats]) => ({
      platform,
      totalAccounts: stats.totalAccounts,
      totalFollowers: stats.totalFollowers,
      averageGrowth: stats.totalGrowth / stats.totalAccounts
    }));
  },

  async getGrowthTrends(days: number = 30): Promise<{
    date: string;
    totalFollowers: number;
    growth: number;
  }[]> {
    await delay(800);
    
    const trends = [];
    const totalFollowers = mockAccounts.reduce((sum, acc) => sum + acc.followers, 0);
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Имитация роста подписчиков
      const randomGrowth = Math.floor(Math.random() * 100) - 50;
      
      trends.push({
        date: date.toISOString().split('T')[0],
        totalFollowers: totalFollowers + (days - i) * randomGrowth,
        growth: randomGrowth
      });
    }
    
    return trends;
  }
}; 