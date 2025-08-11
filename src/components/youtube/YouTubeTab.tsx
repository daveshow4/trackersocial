import React, { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../../context/AppContext';
import { 
  BarChart3, Users, TrendingUp, Eye, Heart, MessageCircle, Share2, Play, 
  Search, Plus, Loader2, CheckCircle, AlertCircle, RefreshCw, Settings,
  ExternalLink, Calendar, Video
} from 'lucide-react';
import { ENV_CONFIG } from '../../env';
import { SocialChannel, SearchResult, ChannelAnalytics, SocialAccount } from '../../types';

interface ChannelStats {
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
}

interface ChannelAnalyticsData {
  currentStats: ChannelStats;
  changes24h: {
    subscribers: number;
    views: number;
  };
  changes7d: {
    subscribers: number;
    views: number;
  };
  topVideos: Array<{
    title: string;
    views: number;
    publishedAt: string;
    thumbnail: string;
  }>;
}

interface YouTubeSearchResult {
  id: {
    channelId: string;
  };
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      default?: { url: string };
      medium?: { url: string };
      high?: { url: string };
    };
    publishedAt: string;
  };
}

export function YouTubeTab() {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'search' | 'imported' | 'analytics'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<YouTubeSearchResult[]>([]);
  const [searchError, setSearchError] = useState('');
  const [showResults, setShowResults] = useState(false);
  
  // Analytics states
  const [selectedChannelId, setSelectedChannelId] = useState('');
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [channelAnalytics, setChannelAnalytics] = useState<ChannelAnalyticsData | null>(null);
  const [analyticsError, setAnalyticsError] = useState('');
  const [importNotification, setImportNotification] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

  // Получаем YouTube аккаунты и каналы
  const youtubeAccounts = state.accounts.accounts.filter(acc => acc.platform === 'youtube');
  const youtubeChannels = state.socialChannels?.filter(channel => 
    'subscriberCount' in channel // Type guard for YouTubeChannel
  ) || [];

  // Debug logging
  console.log('App State:', state);
  console.log('Social Channels:', state.socialChannels);
  console.log('YouTube Channels:', youtubeChannels);
  console.log('YouTube Accounts:', youtubeAccounts);

  const hasApiKey = ENV_CONFIG.YOUTUBE_API_KEY && ENV_CONFIG.YOUTUBE_API_KEY !== 'your_youtube_api_key_here';

  // Мокаем данные аналитики для демонстрации
  const mockAnalytics = {
    totalViews: 2340000,
    totalLikes: 189000,
    totalComments: 45000,
    totalShares: 23000,
    growthRate: 22.1,
    engagementRate: 11.3
  };

  // Debounced search function
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId: number;
      return (query: string) => {
        clearTimeout(timeoutId);
        if (query.trim().length < 2) {
          setSearchResults([]);
          setShowResults(false);
          return;
        }
        timeoutId = setTimeout(() => { performSearch(query); }, 300);
      };
    })(), []
  );

  // Perform real YouTube search using API
  const performSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    setSearchError('');
    
    try {
      if (!hasApiKey) {
        setSearchError('YouTube API key not configured');
        return;
      }

      // Real YouTube API call
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=channel&maxResults=10&key=${ENV_CONFIG.YOUTUBE_API_KEY}`;
      
      const response = await fetch(searchUrl);
      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        // Get detailed channel information for each search result
        const channelIds = data.items.map((item: any) => item.id.channelId).join(',');
        const channelsUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelIds}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`;
        
        const channelsResponse = await fetch(channelsUrl);
        if (!channelsResponse.ok) {
          throw new Error(`Channels API error: ${channelsResponse.status}`);
        }
        
        const channelsData = await channelsResponse.json();
        
        // Map the results to our format
        const results: YouTubeSearchResult[] = data.items.map((item: any, index: number) => {
          const channelInfo = channelsData.items?.[index];
          return {
            id: { channelId: item.id.channelId },
            snippet: {
              title: item.snippet.title,
              description: item.snippet.description,
              thumbnails: item.snippet.thumbnails,
              publishedAt: item.snippet.publishedAt
            }
          };
        });
        
        setSearchResults(results);
        setShowResults(true);
      } else {
        setSearchResults([]);
        setShowResults(true);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('Ошибка поиска. Проверьте API ключ или попробуйте позже.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    debouncedSearch(value);
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      await performSearch(searchQuery.trim());
    }
  };

  const handleImportChannel = async (channel: YouTubeSearchResult) => {
    try {
      // Получаем детальную информацию о канале
      const channelUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,status&id=${channel.id.channelId}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`;
      const response = await fetch(channelUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch channel details: ${response.status}`);
      }
      
      const channelData = await response.json();
      
      if (!channelData.items || channelData.items.length === 0) {
        throw new Error('Channel not found');
      }
      
      const channelInfo = channelData.items[0];
      const stats = channelInfo.statistics || {};
      const status = channelInfo.status || {};
      
      // Определяем статус канала
      let channelStatus: 'active' | 'inactive' | 'suspended' | 'banned' | 'disabled' = 'active';
      let statusReason: string | undefined;
      
      if (status.privacyStatus === 'private') {
        channelStatus = 'inactive';
        statusReason = 'Канал является приватным';
      } else if (status.uploadStatus === 'rejected') {
        channelStatus = 'suspended';
        statusReason = 'Загрузка контента отклонена';
      } else if (status.madeForKids === true) {
        channelStatus = 'active';
        statusReason = 'Канал для детей';
      }
      
      // Создаем новый канал
      const newChannel: SocialChannel = {
        id: `youtube_${channel.id.channelId}_${Date.now()}`,
        platformId: channel.id.channelId,
        title: channel.snippet.title,
        description: channel.snippet.description,
        thumbnail: channel.snippet.thumbnails?.medium?.url || channel.snippet.thumbnails?.default?.url || '',
        publishedAt: channel.snippet.publishedAt,
        importedAt: new Date().toISOString(),
        status: channelStatus,
        statusReason,
        tags: [],
        notes: '',
        importedBy: state.auth.currentUser?.login || 'system',
        subscriberCount: parseInt(stats.subscriberCount) || 0,
        videoCount: parseInt(stats.videoCount) || 0,
        viewCount: parseInt(stats.viewCount) || 0,
        channelUrl: `https://www.youtube.com/channel/${channel.id.channelId}`
      };

      // Создаем новый аккаунт
      const newAccount: SocialAccount = {
        id: `account_${channel.id.channelId}_${Date.now()}`,
        username: channel.snippet.title,
        platform: 'youtube',
        creator: state.auth.currentUser?.login || 'system',
        status: channelStatus,
        statusReason,
        followers: parseInt(stats.subscriberCount) || 0,
        followersChange: 0,
        followersChangePercent: 0,
        tags: [],
        notes: `Импортирован из YouTube: ${channel.snippet.title}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        avatar: channel.snippet.thumbnails?.medium?.url || channel.snippet.thumbnails?.default?.url || '',
        url: `https://www.youtube.com/channel/${channel.id.channelId}`,
        channelId: channel.id.channelId,
        importedFrom: 'youtube_search'
      };

      // Debug logging
      console.log('Dispatching IMPORT_CHANNEL_TO_ACCOUNTS:', { channel: newChannel, account: newAccount });
      
      // Добавляем канал и аккаунт одновременно
      dispatch({ 
        type: 'IMPORT_CHANNEL_TO_ACCOUNTS', 
        payload: { channel: newChannel, account: newAccount } 
      });

      setSearchQuery('');
      setSearchResults([]);
      setShowResults(false);
      
      // Показываем уведомление об успешном импорте
      setImportNotification({ 
        show: true, 
        message: `Канал "${newChannel.title}" успешно импортирован!` 
      });
      
      // Скрываем уведомление через 3 секунды
      setTimeout(() => {
        setImportNotification({ show: false, message: '' });
      }, 3000);
      
    } catch (error) {
      console.error('Ошибка при импорте канала:', error);
      const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
      setImportNotification({ 
        show: true, 
        message: `Ошибка при импорте канала: ${errorMessage}` 
      });
      
      setTimeout(() => {
        setImportNotification({ show: false, message: '' });
      }, 5000);
    }
  };

  // Fetch real channel analytics from YouTube API
  const fetchChannelAnalytics = async (channelId: string) => {
    setIsLoadingAnalytics(true);
    setAnalyticsError('');
    
    try {
      if (!hasApiKey) {
        setAnalyticsError('YouTube API key not configured');
        return;
      }

      // Get channel statistics
      const statsUrl = `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${channelId}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`;
      const statsResponse = await fetch(statsUrl);
      
      if (!statsResponse.ok) {
        throw new Error(`Stats API error: ${statsResponse.status}`);
      }
      
      const statsData = await statsResponse.json();
      
      if (statsData.items && statsData.items.length > 0) {
        const stats = statsData.items[0].statistics;
        
        // Get channel videos for top content
        const videosUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&order=viewCount&maxResults=5&key=${ENV_CONFIG.YOUTUBE_API_KEY}`;
        const videosResponse = await fetch(videosUrl);
        
        let topVideos: Array<{title: string; views: number; publishedAt: string; thumbnail: string}> = [];
        
        if (videosResponse.ok) {
          const videosData = await videosResponse.json();
          if (videosData.items && videosData.items.length > 0) {
            // Get video statistics for each video
            const videoIds = videosData.items.map((item: any) => item.id.videoId).join(',');
            const videoStatsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoIds}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`;
            
            const videoStatsResponse = await fetch(videoStatsUrl);
            if (videoStatsResponse.ok) {
              const videoStatsData = await videoStatsResponse.json();
              
              topVideos = videosData.items.map((item: any, index: number) => {
                const videoStats = videoStatsData.items?.[index]?.statistics;
                return {
                  title: item.snippet.title,
                  views: parseInt(videoStats?.viewCount || '0'),
                  publishedAt: item.snippet.publishedAt,
                  thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || ''
                };
              });
            }
          }
        }

        const analytics: ChannelAnalyticsData = {
          currentStats: {
            subscriberCount: parseInt(stats.subscriberCount) || 0,
            viewCount: parseInt(stats.viewCount) || 0,
            videoCount: parseInt(stats.videoCount) || 0
          },
          changes24h: {
            subscribers: Math.floor(Math.random() * 1000) - 500, // Mock for now
            views: Math.floor(Math.random() * 10000) - 5000
          },
          changes7d: {
            subscribers: Math.floor(Math.random() * 5000) - 2500, // Mock for now
            views: Math.floor(Math.random() * 50000) - 25000
          },
          topVideos: topVideos.length > 0 ? topVideos : Array.from({ length: 5 }, (_, i) => ({
            title: `Sample Video ${i + 1}`,
            views: Math.floor(Math.random() * 1000000) + 10000,
            publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
            thumbnail: `https://via.placeholder.com/120x90/FF0000/FFFFFF?text=Video+${i + 1}`
          }))
        };

        setChannelAnalytics(analytics);
      } else {
        throw new Error('Channel not found');
      }
    } catch (error) {
      console.error('Analytics error:', error);
      setAnalyticsError('Ошибка получения аналитики. Проверьте API ключ или попробуйте позже.');
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const handleChannelSelect = (channelId: string) => {
    setSelectedChannelId(channelId);
    fetchChannelAnalytics(channelId);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
    return num.toString();
  };

  const formatChange = (change: number): string => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${formatNumber(change)}`;
  };

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-black">YouTube Аналитика</h2>
          <p className="text-black/60">Управление и аналитика YouTube аккаунтов</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-2xl">▶️</span>
          <span className="text-lg font-semibold text-black">YouTube</span>
        </div>
      </div>

      {/* API Status */}
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-black/60">API Status:</span>
          {hasApiKey ? (
            <span className="flex items-center gap-1 text-green-600">
              <CheckCircle size={14} />
              Configured
            </span>
          ) : (
            <span className="flex items-center gap-1 text-red-600">
              <AlertCircle size={14} />
              Not Configured
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-black/60">Tracking:</span>
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
            {youtubeChannels.length} channels
          </span>
        </div>
      </div>

      {/* Import Notifications */}
      {importNotification.show && (
        <div className={`p-4 rounded-lg border ${
          importNotification.message.includes('Ошибка') 
            ? 'bg-red-50 border-red-200 text-red-800' 
            : 'bg-green-50 border-green-200 text-green-800'
        }`}>
          <div className="flex items-center gap-2">
            {importNotification.message.includes('Ошибка') ? (
              <AlertCircle size={16} className="text-red-600" />
            ) : (
              <CheckCircle size={16} className="text-green-600" />
            )}
            <span className="text-sm font-medium">{importNotification.message}</span>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border p-1">
        <div className="flex space-x-1">
          {[
            { id: 'overview', label: 'Обзор', icon: BarChart3 },
            { id: 'search', label: 'Поиск & Импорт', icon: Search },
            { id: 'imported', label: 'Импортированные', icon: Users },
            { id: 'analytics', label: 'Аналитика', icon: TrendingUp }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-black/60 hover:text-black hover:bg-gray-50'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Статистика */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-white p-4 rounded-xl border border-black/10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-black/10 rounded-lg">
                    <Users className="w-5 h-5 text-black" />
                  </div>
                  <div>
                    <div className="text-sm text-black/60">Аккаунты</div>
                    <div className="text-xl font-bold text-black">{youtubeAccounts.length}</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-black/10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Eye className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm text-black/60">Просмотры</div>
                    <div className="text-xl font-bold text-black">
                      {(mockAnalytics.totalViews / 1000000).toFixed(1)}M
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-black/10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Heart className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <div className="text-sm text-black/60">Лайки</div>
                    <div className="text-xl font-bold text-black">
                      {(mockAnalytics.totalLikes / 1000).toFixed(0)}K
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-black/10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-black/60">Комментарии</div>
                    <div className="text-xl font-bold text-black">
                      {(mockAnalytics.totalComments / 1000).toFixed(0)}K
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-black/10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Share2 className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-sm text-black/60">Репосты</div>
                    <div className="text-xl font-bold text-black">
                      {(mockAnalytics.totalShares / 1000).toFixed(0)}K
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-black/10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-sm text-black/60">Рост</div>
                    <div className="text-xl font-bold text-black">+{mockAnalytics.growthRate}%</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Графики и аналитика */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-black/10">
                <h3 className="text-lg font-semibold text-black mb-4">Активность по дням</h3>
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center text-black/40">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                    <p>График активности</p>
                    <p className="text-sm">Данные за последние 30 дней</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-black/10">
                <h3 className="text-lg font-semibold text-black mb-4">Топ видео</h3>
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-12 h-12 bg-black/10 rounded-lg flex items-center justify-center">
                        <Play className="w-6 h-6 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-black">Видео #{item}</div>
                        <div className="text-sm text-black/60">
                          {item === 1 ? '234K просмотров' : item === 2 ? '189K просмотров' : '156K просмотров'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-black">
                          {item === 1 ? '+22.1%' : item === 2 ? '+18.7%' : '+15.3%'}
                        </div>
                        <div className="text-xs text-black/40">рост</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'search' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-black mb-4">Поиск & Импорт YouTube каналов</h2>
            {!hasApiKey ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 mb-2">⚠️ YouTube API не настроен</h4>
                <p className="text-yellow-800 text-sm mb-3">
                  Для поиска YouTube каналов необходимо настроить YouTube API ключ в настройках.
                </p>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 text-sm"
                >
                  Настроить API
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Search Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">
                      Поиск YouTube каналов
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={handleInputChange}
                          placeholder="Начните вводить название YouTube канала..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 pr-12"
                          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        {searchQuery.length > 0 && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              searchQuery.length < 2 ? 'bg-gray-100 text-gray-400' : 'bg-green-100 text-green-600'
                            }`}>
                              {searchQuery.length}/2
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={handleSearch}
                        disabled={isSearching || !searchQuery.trim()}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                      >
                        {isSearching ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Поиск...
                          </>
                        ) : (
                          <>
                            <Search size={16} />
                            Поиск
                          </>
                        )}
                      </button>
                    </div>
                    
                    {/* Search Status */}
                    <div className="flex items-center gap-2 text-sm mt-2">
                      {searchQuery.length > 0 && (
                        <>
                          {searchQuery.length < 2 ? (
                            <span className="text-black/40">Введите минимум 2 символа для поиска</span>
                          ) : isSearching ? (
                            <span className="text-blue-600">🔍 Поиск каналов...</span>
                          ) : showResults && searchResults.length > 0 ? (
                            <span className="text-green-600">✅ Найдено {searchResults.length} каналов</span>
                          ) : showResults && searchResults.length === 0 ? (
                            <span className="text-gray-500">❌ Каналы не найдены</span>
                          ) : (
                            <span className="text-blue-600">💡 Нажмите Enter или кнопку Поиск</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Search Results */}
                {showResults && searchResults.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-medium text-black">Результаты поиска</h3>
                    {searchResults.map((channel) => (
                      <div key={channel.id.channelId} className="border border-gray-200 rounded-lg p-4 flex items-center gap-4">
                        <img
                          src={channel.snippet.thumbnails?.medium?.url || channel.snippet.thumbnails?.default?.url || ''}
                          alt={channel.snippet.title}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-black line-clamp-1">{channel.snippet.title}</h4>
                          <p className="text-sm text-black/60 line-clamp-2 mt-1">{channel.snippet.description}</p>
                          <div className="flex items-center gap-2 mt-2 text-xs text-black/40">
                            <span>ID: {channel.id.channelId}</span>
                            <span>•</span>
                            <span>Опубликован: {new Date(channel.snippet.publishedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleImportChannel(channel)}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2 text-sm transition-colors"
                        >
                          <Plus size={14} />
                          Импорт
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {searchError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800 text-sm">{searchError}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'imported' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-black mb-4">Импортированные YouTube каналы</h2>
            
            {youtubeChannels.length > 0 ? (
              <div className="space-y-4">
                {youtubeChannels.map((channel) => {
                  // Проверяем, что это YouTube канал
                  const isYouTubeChannel = 'subscriberCount' in channel;
                  
                  return (
                    <div key={channel.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start gap-4">
                        <img
                          src={channel.thumbnail}
                          alt={channel.title}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-black truncate">{channel.title}</h4>
                              <p className="text-sm text-black/60 mt-1 line-clamp-2">{channel.description}</p>
                              
                              {isYouTubeChannel && (
                                <div className="flex items-center gap-4 mt-3 text-xs text-black/40">
                                  <span className="flex items-center gap-1">
                                    <span>👤</span>
                                    {(channel as any).subscriberCount ? `${(channel as any).subscriberCount.toLocaleString()}` : 'N/A'}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <span>🎥</span>
                                    {(channel as any).videoCount ? `${(channel as any).videoCount.toLocaleString()}` : 'N/A'}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <span>👁️</span>
                                    {(channel as any).viewCount ? `${(channel as any).viewCount.toLocaleString()}` : 'N/A'}
                                  </span>
                                </div>
                              )}
                              
                              <div className="flex items-center gap-4 mt-2 text-xs text-black/40">
                                <span>ID: {channel.platformId}</span>
                                <span>•</span>
                                <span>Импортирован: {new Date(channel.importedAt).toLocaleDateString()}</span>
                                {channel.importedBy && (
                                  <>
                                    <span>•</span>
                                    <span>Импортировал: {channel.importedBy}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex flex-col items-end gap-2">
                              {/* Status with tooltip */}
                              <div className="relative group">
                                <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full cursor-help ${
                                  channel.status === 'active' ? 'bg-green-100 text-green-800' :
                                  channel.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                                  channel.status === 'suspended' ? 'bg-red-100 text-red-800' :
                                  channel.status === 'banned' ? 'bg-red-200 text-red-900' :
                                  'bg-gray-200 text-gray-900'
                                }`}>
                                  {channel.status === 'active' ? 'Активен' :
                                   channel.status === 'inactive' ? 'Неактивен' :
                                   channel.status === 'suspended' ? 'Заблокирован' :
                                   channel.status === 'banned' ? 'Забанен' :
                                   'Выключен'}
                                </span>
                                {channel.statusReason && (
                                  <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-black text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                                      <div className="relative">
                                        Причина: {channel.statusReason}
                                        <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black"></div>
                                      </div>
                                    </div>
                                  )}
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => handleChannelSelect(channel.platformId)}
                                  className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                                >
                                  Аналитика
                                </button>
                                <a 
                                  href={isYouTubeChannel && (channel as any).channelUrl ? (channel as any).channelUrl : `https://www.youtube.com/channel/${channel.platformId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1 text-xs bg-black/10 text-black rounded-lg hover:bg-black/20 transition-colors"
                                >
                                  Открыть
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">▶️</div>
                <h3 className="text-lg font-semibold text-black mb-2">Нет импортированных каналов</h3>
                <p className="text-black/60 mb-4">Импортируйте YouTube каналы для начала работы с аналитикой</p>
                <button 
                  onClick={() => setActiveTab('search')}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Поиск каналов
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-black mb-4">Аналитика YouTube каналов</h2>
            
            {!hasApiKey ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 mb-2">⚠️ YouTube API не настроен</h4>
                <p className="text-yellow-800 text-sm mb-3">
                  Для получения аналитики необходимо настроить YouTube API ключ.
                </p>
                <div className="text-sm text-yellow-700">
                  <p>Добавьте в .env файл:</p>
                  <code className="bg-yellow-100 px-2 py-1 rounded">YOUTUBE_API_KEY=your_api_key_here</code>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Channel Selection */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Выберите канал для анализа
                  </label>
                  <select
                    value={selectedChannelId}
                    onChange={(e) => handleChannelSelect(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">Выберите канал...</option>
                    {youtubeChannels.map((channel) => (
                      <option key={channel.id} value={channel.platformId}>
                        {channel.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Analytics Display */}
                {selectedChannelId && (
                  <div>
                    {isLoadingAnalytics ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 size={24} className="animate-spin text-red-600" />
                        <span className="ml-2 text-black/60">Загрузка аналитики...</span>
                      </div>
                    ) : channelAnalytics ? (
                      <div className="space-y-6">
                        {/* Current Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="text-sm text-black/60">Подписчики</div>
                            <div className="text-2xl font-bold text-black">
                              {formatNumber(channelAnalytics.currentStats.subscriberCount)}
                            </div>
                            <div className="text-sm text-green-600">
                              {formatChange(channelAnalytics.changes24h.subscribers)} за 24ч
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="text-sm text-black/60">Просмотры</div>
                            <div className="text-2xl font-bold text-black">
                              {formatNumber(channelAnalytics.currentStats.viewCount)}
                            </div>
                            <div className="text-sm text-green-600">
                              {formatChange(channelAnalytics.changes24h.views)} за 24ч
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="text-sm text-black/60">Видео</div>
                            <div className="text-2xl font-bold text-black">
                              {formatNumber(channelAnalytics.currentStats.videoCount)}
                            </div>
                            <div className="text-sm text-black/40">всего</div>
                          </div>
                        </div>

                        {/* Top Videos */}
                        <div>
                          <h3 className="text-lg font-semibold text-black mb-4">Топ видео</h3>
                          <div className="space-y-3">
                            {channelAnalytics.topVideos.map((video, index) => (
                              <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                                <img
                                  src={video.thumbnail}
                                  alt={video.title}
                                  className="w-20 h-15 rounded object-cover"
                                />
                                <div className="flex-1">
                                  <h4 className="font-medium text-black">{video.title}</h4>
                                  <div className="flex items-center gap-4 mt-1 text-sm text-black/60">
                                    <span>{formatNumber(video.views)} просмотров</span>
                                    <span>•</span>
                                    <span>{new Date(video.publishedAt).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : analyticsError ? (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800 text-sm">{analyticsError}</p>
                      </div>
                    ) : (
                      <div className="text-center py-12 text-black/40">
                        Выберите канал для просмотра аналитики
                      </div>
                    )}
                  </div>
                )}

                {!selectedChannelId && (
                  <div className="text-center py-12 text-black/40">
                    Выберите канал из списка выше для просмотра аналитики
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 