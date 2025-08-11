import React, { useState, useEffect } from 'react';
import { Play, BarChart3, Search, Settings, CheckCircle, AlertCircle, Loader2, TrendingUp, TrendingDown, Eye, Users, Video, Calendar } from 'lucide-react';
import { ENV_CONFIG } from '../../env';
import { useAppContext } from '../../context/AppContext';
import { YouTubeChannel } from '../../types';

// Analytics data interfaces
interface ChannelStats {
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  lastUpdated: string;
}

interface ChannelAnalytics {
  channelId: string;
  currentStats: ChannelStats;
  changes24h: {
    subscribers: number;
    views: number;
    videos: number;
  };
  changes7d: {
    subscribers: number;
    views: number;
    videos: number;
  };
  topVideos: Array<{
    id: string;
    title: string;
    views: number;
    publishedAt: string;
    thumbnail: string;
  }>;
}

export function SimpleYouTubeTab() {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<'search' | 'imported' | 'analytics' | 'settings'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchError, setSearchError] = useState('');
  
  // Analytics states
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [channelAnalytics, setChannelAnalytics] = useState<ChannelAnalytics | null>(null);
  const [analyticsError, setAnalyticsError] = useState('');

  const tabs = [
    {
      id: 'search',
      label: 'Search & Import',
      icon: Search,
      description: 'Search for YouTube channels and import them to CRM'
    },
    {
      id: 'imported',
      label: 'Imported Channels',
      icon: Play,
      description: 'View all imported YouTube channels in CRM'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      description: 'View detailed analytics for selected channels'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      description: 'Configure YouTube API settings and preferences'
    }
  ];

  const hasApiKey = ENV_CONFIG.YOUTUBE_API_KEY && ENV_CONFIG.YOUTUBE_API_KEY !== 'your_api_key_here';

  // Fetch channel analytics
  const fetchChannelAnalytics = async (channelId: string) => {
    if (!hasApiKey) return;
    
    setIsLoadingAnalytics(true);
    setAnalyticsError('');
    
    try {
      // Fetch current channel statistics
      const statsResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${channelId}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`
      );
      
      if (!statsResponse.ok) {
        throw new Error('Failed to fetch channel statistics');
      }
      
      const statsData = await statsResponse.json();
      
      if (!statsData.items || statsData.items.length === 0) {
        throw new Error('Channel not found');
      }
      
      const currentStats = statsData.items[0].statistics;
      
      // Fetch recent videos for top videos calculation
      const videosResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&order=date&maxResults=20&key=${ENV_CONFIG.YOUTUBE_API_KEY}`
      );
      
      if (!videosResponse.ok) {
        throw new Error('Failed to fetch channel videos');
      }
      
      const videosData = await videosResponse.json();
      
      // Get video details for views
      let topVideos: any[] = [];
      if (videosData.items && videosData.items.length > 0) {
        const videoIds = videosData.items.slice(0, 10).map((item: any) => item.id.videoId);
        const videoDetailsResponse = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds.join(',')}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`
        );
        
        if (videoDetailsResponse.ok) {
          const videoDetails = await videoDetailsResponse.json();
          topVideos = videoDetails.items.map((video: any) => ({
            id: video.id,
            title: video.snippet.title,
            views: parseInt(video.statistics.viewCount || '0'),
            publishedAt: video.snippet.publishedAt,
            thumbnail: video.snippet.thumbnails?.medium?.url || ''
          })).sort((a: any, b: any) => b.views - a.views).slice(0, 5);
        }
      }
      
      // Calculate mock changes (in real app, you'd store historical data)
      const mockChanges24h = {
        subscribers: Math.floor(Math.random() * 100) - 50,
        views: Math.floor(Math.random() * 10000) - 5000,
        videos: Math.floor(Math.random() * 3) - 1
      };
      
      const mockChanges7d = {
        subscribers: Math.floor(Math.random() * 500) - 250,
        views: Math.floor(Math.random() * 50000) - 25000,
        videos: Math.floor(Math.random() * 10) - 5
      };
      
      const analytics: ChannelAnalytics = {
        channelId,
        currentStats: {
          subscriberCount: parseInt(currentStats.subscriberCount || '0'),
          viewCount: parseInt(currentStats.viewCount || '0'),
          videoCount: parseInt(currentStats.videoCount || '0'),
          lastUpdated: new Date().toISOString()
        },
        changes24h: mockChanges24h,
        changes7d: mockChanges7d,
        topVideos
      };
      
      setChannelAnalytics(analytics);
      
    } catch (error: any) {
      setAnalyticsError(error.message || 'Failed to fetch analytics');
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  // Handle channel selection for analytics
  const handleChannelSelect = (channelId: string) => {
    setSelectedChannelId(channelId);
    if (channelId) {
      fetchChannelAnalytics(channelId);
    } else {
      setChannelAnalytics(null);
    }
  };

  // Format number with K, M, B suffixes
  const formatNumber = (num: number): string => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // Format percentage change
  const formatChange = (change: number): string => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change}%`;
  };

  // Calculate percentage change
  const calculatePercentageChange = (current: number, change: number): number => {
    if (current === 0) return 0;
    return Math.round((change / current) * 100);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setSearchError('');
    setSearchResults([]);

    try {
      // Здесь будет вызов YouTube API
      const response = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQuery)}&type=channel&key=${ENV_CONFIG.YOUTUBE_API_KEY}&maxResults=10`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch from YouTube API');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || 'YouTube API error');
      }

      setSearchResults(data.items || []);
    } catch (error: any) {
      setSearchError(error.message || 'Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const handleImportChannel = (channel: any) => {
    // Создаем объект YouTubeChannel для CRM
    const youtubeChannel: YouTubeChannel = {
      id: `yt_${Date.now()}`, // Генерируем уникальный ID
      channelId: channel.id.channelId,
      title: channel.snippet.title,
      description: channel.snippet.description,
      thumbnail: channel.snippet.thumbnails?.default?.url || '',
      publishedAt: channel.snippet.publishedAt,
      importedAt: new Date().toISOString(),
      status: 'active',
      tags: ['youtube', 'imported'],
      notes: `Imported from YouTube search on ${new Date().toLocaleDateString()}`
    };

    // Добавляем канал в CRM через контекст
    dispatch({ type: 'ADD_YOUTUBE_CHANNEL', payload: youtubeChannel });
    
    // Показываем уведомление
    alert(`Канал "${channel.snippet.title}" успешно добавлен в CRM!`);
    
    // Очищаем результаты поиска
    setSearchResults([]);
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-red-100 rounded-lg">
            <Play size={24} className="text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">YouTube Integration</h1>
            <p className="text-gray-600">Search, import, and analyze YouTube channels</p>
          </div>

          {/* API Status */}
          <div className="ml-auto flex items-center gap-2">
            {hasApiKey ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle size={16} />
                <span className="text-sm font-medium">API Ready</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle size={16} />
                <span className="text-sm font-medium">API Not Configured</span>
              </div>
            )}
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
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
          {activeTab === 'search' && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Search & Import</h2>
              {hasApiKey ? (
                <div className="space-y-6">
                  {/* Search Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Search for YouTube Channels
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Enter channel name, URL, or keywords..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button
                          onClick={handleSearch}
                          disabled={isSearching || !searchQuery.trim()}
                          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {isSearching ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              Searching...
                            </>
                          ) : (
                            <>
                              <Search size={16} />
                              Search
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        You can search by channel name, paste a YouTube channel URL, or use keywords
                      </p>
                    </div>
                  </div>

                  {/* Search Results */}
                  {searchError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-800">❌ Error: {searchError}</p>
                    </div>
                  )}

                  {searchResults.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        Found {searchResults.length} channels:
                      </h3>
                      <div className="grid gap-4">
                        {searchResults.map((channel) => (
                          <div key={channel.id.channelId} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                            <div className="flex items-start gap-4">
                              <img
                                src={channel.snippet.thumbnails?.default?.url || '/placeholder-avatar.png'}
                                alt={channel.snippet.title}
                                className="w-16 h-16 rounded-full object-cover"
                              />
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{channel.snippet.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{channel.snippet.description}</p>
                                <div className="flex items-center gap-4 mt-2">
                                  <span className="text-xs text-gray-500">
                                    Channel ID: {channel.id.channelId}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    Published: {new Date(channel.snippet.publishedAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleImportChannel(channel)}
                                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                              >
                                Import to CRM
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instructions */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">How to search:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Type channel name (e.g., "PewDiePie", "MrBeast")</li>
                      <li>• Paste YouTube channel URL</li>
                      <li>• Use keywords related to content</li>
                      <li>• Click "Search" or press Enter</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-600">This feature requires YouTube API configuration.</p>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800">
                      ⚠️ Please configure your YouTube API key in the env.ts file to enable this feature.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'imported' && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Imported Channels</h2>
              {state.youtubeChannels.length > 0 ? (
                <div className="grid gap-4">
                  {state.youtubeChannels.map((channel) => (
                    <div key={channel.id} className="border border-gray-200 rounded-lg p-4 flex items-center gap-4">
                      <img
                        src={channel.thumbnail || '/placeholder-avatar.png'}
                        alt={channel.title}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{channel.title}</h4>
                        <p className="text-sm text-gray-600">{channel.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>Channel ID: {channel.channelId}</span>
                          <span>Imported: {new Date(channel.importedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            channel.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : channel.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {channel.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => handleChannelSelect(channel.channelId)}
                          className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm flex items-center gap-2"
                        >
                          <BarChart3 size={14} />
                          View Analytics
                        </button>
                        <button
                          onClick={() => {
                            dispatch({
                              type: 'UPDATE_YOUTUBE_CHANNEL',
                              payload: {
                                id: channel.id,
                                updates: { status: channel.status === 'active' ? 'inactive' : 'active' }
                              }
                            });
                          }}
                          className={`px-3 py-2 rounded-md text-sm flex items-center gap-2 ${
                            channel.status === 'active'
                              ? 'bg-red-600 text-white hover:bg-red-700'
                              : 'bg-green-600 text-white hover:bg-green-700'
                          }`}
                        >
                          {channel.status === 'active' ? 'Stop Tracking' : 'Start Tracking'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No YouTube channels imported yet.</p>
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Channel Analytics</h2>
                
                {!hasApiKey ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800">
                      ⚠️ Analytics require a configured YouTube API key.
                    </p>
                  </div>
                ) : state.youtubeChannels.length === 0 ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-800">
                      ℹ️ Import some YouTube channels first to view analytics.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                                         {/* Channel Selection */}
                     <div className="flex gap-3">
                       <div className="flex-1">
                         <label className="block text-sm font-medium text-gray-700 mb-2">
                           Select Channel for Analytics
                         </label>
                         <select
                           value={selectedChannelId}
                           onChange={(e) => handleChannelSelect(e.target.value)}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                         >
                           <option value="">Choose a channel...</option>
                           {state.youtubeChannels.map((channel) => (
                             <option key={channel.id} value={channel.channelId}>
                               {channel.title}
                             </option>
                           ))}
                         </select>
                       </div>
                       {selectedChannelId && (
                         <div className="flex items-end">
                           <button
                             onClick={() => fetchChannelAnalytics(selectedChannelId)}
                             disabled={isLoadingAnalytics}
                             className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                           >
                             {isLoadingAnalytics ? (
                               <Loader2 size={16} className="animate-spin" />
                             ) : (
                               <BarChart3 size={16} />
                             )}
                             Refresh
                           </button>
                         </div>
                       )}
                     </div>

                    {/* Analytics Display */}
                    {isLoadingAnalytics && (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 size={24} className="animate-spin text-red-600" />
                        <span className="ml-2 text-gray-600">Loading analytics...</span>
                      </div>
                    )}

                    {analyticsError && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800">❌ Error: {analyticsError}</p>
                      </div>
                    )}

                    {channelAnalytics && (
                      <div className="space-y-6">
                        {/* Current Statistics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <Users size={20} className="text-blue-600" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-blue-900">Subscribers</p>
                                <p className="text-2xl font-bold text-blue-800">
                                  {formatNumber(channelAnalytics.currentStats.subscriberCount)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-green-100 rounded-lg">
                                <Eye size={20} className="text-green-600" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-green-900">Total Views</p>
                                <p className="text-2xl font-bold text-green-800">
                                  {formatNumber(channelAnalytics.currentStats.viewCount)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-purple-100 rounded-lg">
                                <Video size={20} className="text-purple-600" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-purple-900">Videos</p>
                                <p className="text-2xl font-bold text-purple-800">
                                  {formatNumber(channelAnalytics.currentStats.videoCount)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Changes Over Time */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Changes (24h)</h3>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Subscribers</span>
                                <div className="flex items-center gap-2">
                                  {channelAnalytics.changes24h.subscribers >= 0 ? (
                                    <TrendingUp size={16} className="text-green-600" />
                                  ) : (
                                    <TrendingDown size={16} className="text-red-600" />
                                  )}
                                  <span className={`font-medium ${
                                    channelAnalytics.changes24h.subscribers >= 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {formatChange(channelAnalytics.changes24h.subscribers)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Views</span>
                                <div className="flex items-center gap-2">
                                  {channelAnalytics.changes24h.views >= 0 ? (
                                    <TrendingUp size={16} className="text-green-600" />
                                  ) : (
                                    <TrendingDown size={16} className="text-red-600" />
                                  )}
                                  <span className={`font-medium ${
                                    channelAnalytics.changes24h.views >= 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {formatChange(calculatePercentageChange(channelAnalytics.currentStats.viewCount, channelAnalytics.changes24h.views))}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Changes (7 days)</h3>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Subscribers</span>
                                <div className="flex items-center gap-2">
                                  {channelAnalytics.changes7d.subscribers >= 0 ? (
                                    <TrendingUp size={16} className="text-green-600" />
                                  ) : (
                                    <TrendingDown size={16} className="text-red-600" />
                                  )}
                                  <span className={`font-medium ${
                                    channelAnalytics.changes7d.subscribers >= 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {formatChange(channelAnalytics.changes7d.subscribers)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Views</span>
                                <div className="flex items-center gap-2">
                                  {channelAnalytics.changes7d.views >= 0 ? (
                                    <TrendingUp size={16} className="text-green-600" />
                                  ) : (
                                    <TrendingDown size={16} className="text-red-600" />
                                  )}
                                  <span className={`font-medium ${
                                    channelAnalytics.changes7d.views >= 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {formatChange(calculatePercentageChange(channelAnalytics.currentStats.viewCount, channelAnalytics.changes7d.views))}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Top Videos */}
                        {channelAnalytics.topVideos.length > 0 && (
                          <div className="bg-white border border-gray-200 rounded-lg p-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Top Videos (Last 7 Days)</h3>
                            <div className="space-y-3">
                              {channelAnalytics.topVideos.map((video, index) => (
                                <div key={video.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                  <div className="flex-shrink-0">
                                    <span className="text-lg font-bold text-gray-400">#{index + 1}</span>
                                  </div>
                                  <img
                                    src={video.thumbnail}
                                    alt={video.title}
                                    className="w-16 h-12 object-cover rounded"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-gray-900 truncate">{video.title}</h4>
                                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                      <span className="flex items-center gap-1">
                                        <Eye size={14} />
                                        {formatNumber(video.views)}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Calendar size={14} />
                                        {new Date(video.publishedAt).toLocaleDateString()}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Last Updated */}
                        <div className="text-sm text-gray-500 text-center">
                          Last updated: {new Date(channelAnalytics.currentStats.lastUpdated).toLocaleString()}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    YouTube API Key Status
                  </label>
                  <div className={`p-3 rounded-md border ${
                    hasApiKey ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}>
                    {hasApiKey ? (
                      <p className="text-green-800">
                        ✅ Configured: {ENV_CONFIG.YOUTUBE_API_KEY.substring(0, 20)}...
                      </p>
                    ) : (
                      <p className="text-red-800">
                        ❌ Not configured. Please update src/env.ts file.
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OAuth Client ID
                  </label>
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                    <p className="text-gray-600">
                      {ENV_CONFIG.YOUTUBE_CLIENT_ID === 'your_oauth2_client_id_here' 
                        ? 'Not configured' 
                        : ENV_CONFIG.YOUTUBE_CLIENT_ID}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OAuth Client Secret
                  </label>
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                    <p className="text-green-800">
                      {ENV_CONFIG.YOUTUBE_CLIENT_SECRET === 'your_oauth2_client_secret_here' 
                        ? 'Not configured' 
                        : ENV_CONFIG.YOUTUBE_CLIENT_SECRET}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 