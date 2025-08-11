import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, BarChart3, Search, Settings, CheckCircle, AlertCircle, 
  Loader2, TrendingUp, TrendingDown, Eye, Users, Video, Calendar, 
  ExternalLink, Instagram, Twitter, Music, Plus, RefreshCw
} from 'lucide-react';
import { ENV_CONFIG } from '../env';
import { useAppContext } from '../context/AppContext';
import { SocialChannel, PlatformConfig, SearchResult, ChannelAnalytics } from '../types';
import { instagramService, twitterService, tiktokService } from '../services/youtube-api';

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

const PLATFORM_ICONS = {
  youtube: Play,
  instagram: Instagram,
  twitter: Twitter,
  tiktok: Music
};

const PLATFORM_COLORS = {
  youtube: '#FF0000',
  instagram: '#E4405F',
  twitter: '#1DA1F2',
  tiktok: '#000000'
};

export function SocialMediaTab() {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<'search' | 'imported' | 'analytics' | 'settings'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState('');
  const [showResults, setShowResults] = useState(false);
  
  // Analytics states
  const [selectedChannelId, setSelectedChannelId] = useState('');
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [channelAnalytics, setChannelAnalytics] = useState<ChannelAnalyticsData | null>(null);
  const [analyticsError, setAnalyticsError] = useState('');

  const hasApiKey = ENV_CONFIG.YOUTUBE_API_KEY && ENV_CONFIG.YOUTUBE_API_KEY !== 'your_youtube_api_key_here';
  const currentPlatform = state.selectedPlatform;
  const platformChannels = state.socialChannels.filter(channel => 
    channel.platformId === currentPlatform
  );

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

  // Perform search based on platform
  const performSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    setSearchError('');
    
    try {
      let results: SearchResult[] = [];
      
      switch (currentPlatform) {
        case 'youtube':
          if (!hasApiKey) {
            setSearchError('YouTube API key not configured');
            return;
          }
          const response = await fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=channel&key=${ENV_CONFIG.YOUTUBE_API_KEY}&maxResults=10`
          );
          if (!response.ok) throw new Error('YouTube API request failed');
          const data = await response.json();
          results = data.items.map((item: any) => ({
            id: item.id.channelId,
            title: item.snippet.channelTitle,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails.default.url,
            platform: 'youtube',
            publishedAt: item.snippet.publishedAt
          }));
          break;
          
        case 'instagram':
          results = await instagramService.searchChannels(query);
          break;
          
        case 'twitter':
          results = await twitterService.searchChannels(query);
          break;
          
        case 'tiktok':
          results = await tiktokService.searchChannels(query);
          break;
      }
      
      setSearchResults(results);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setSearchError(`Failed to search ${currentPlatform}: ${error instanceof Error ? error.message : 'Unknown error'}`);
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

  const handleImportChannel = (channel: SearchResult) => {
    const newChannel: SocialChannel = {
      id: `${currentPlatform}_${channel.id}_${Date.now()}`,
      platformId: channel.id,
      title: channel.title,
      description: channel.description,
      thumbnail: channel.thumbnail,
      publishedAt: channel.publishedAt,
      importedAt: new Date().toISOString(),
      status: 'active',
      tags: [],
      notes: '',
      ...(currentPlatform === 'youtube' && {
        subscriberCount: 0,
        videoCount: 0,
        viewCount: 0
      })
    };

    dispatch({ type: 'ADD_SOCIAL_CHANNEL', payload: newChannel });
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
  };

  const fetchChannelAnalytics = async (channelId: string) => {
    setIsLoadingAnalytics(true);
    setAnalyticsError('');
    
    try {
      let analytics: ChannelAnalyticsData;
      
      switch (currentPlatform) {
        case 'youtube':
          if (!hasApiKey) {
            setAnalyticsError('YouTube API key not configured');
            return;
          }
          // Fetch real YouTube stats
          const response = await fetch(
            `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${channelId}&key=${ENV_CONFIG.YOUTUBE_API_KEY}`
          );
          if (!response.ok) throw new Error('YouTube API request failed');
          const data = await response.json();
          
          if (data.items && data.items.length > 0) {
            const stats = data.items[0].statistics;
            const currentStats = {
              subscriberCount: parseInt(stats.subscriberCount) || 0,
              viewCount: parseInt(stats.viewCount) || 0,
              videoCount: parseInt(stats.videoCount) || 0
            };
            
            // Mock changes (in real app, you'd fetch historical data)
            analytics = {
              currentStats,
              changes24h: {
                subscribers: Math.floor(Math.random() * 1000) - 500,
                views: Math.floor(Math.random() * 10000) - 5000
              },
              changes7d: {
                subscribers: Math.floor(Math.random() * 5000) - 2500,
                views: Math.floor(Math.random() * 50000) - 25000
              },
              topVideos: Array.from({ length: 5 }, (_, i) => ({
                title: `Sample Video ${i + 1}`,
                views: Math.floor(Math.random() * 1000000) + 10000,
                publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
                thumbnail: `https://via.placeholder.com/120x90/FF0000/FFFFFF?text=Video+${i + 1}`
              }))
            };
          } else {
            throw new Error('Channel not found');
          }
          break;
          
        case 'instagram':
          analytics = await instagramService.getChannelStats(channelId);
          break;
          
        case 'twitter':
          analytics = await twitterService.getChannelStats(channelId);
          break;
          
        case 'tiktok':
          analytics = await tiktokService.getChannelStats(channelId);
          break;
          
        default:
          throw new Error('Unsupported platform');
      }
      
      setChannelAnalytics(analytics);
    } catch (error) {
      console.error('Analytics error:', error);
      setAnalyticsError(`Failed to fetch analytics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const handleChannelSelect = (channelId: string) => {
    setSelectedChannelId(channelId);
    if (channelId) {
      fetchChannelAnalytics(channelId);
    } else {
      setChannelAnalytics(null);
      setAnalyticsError('');
    }
  };

  const handlePlatformChange = (platform: 'youtube' | 'instagram' | 'twitter' | 'tiktok') => {
    dispatch({ type: 'SET_SELECTED_PLATFORM', payload: platform });
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
    setSelectedChannelId('');
    setChannelAnalytics(null);
    setAnalyticsError('');
  };

  // Utility functions
  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatChange = (change: number): string => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${formatNumber(change)}`;
  };

  const calculatePercentageChange = (current: number, change: number): number => {
    if (current === 0) return 0;
    return (change / current) * 100;
  };

  const PlatformIcon = PLATFORM_ICONS[currentPlatform];

  return (
    <div className="space-y-6">
      {/* Header with Platform Selection */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-xl"
              style={{ backgroundColor: PLATFORM_COLORS[currentPlatform] }}
            >
              <PlatformIcon size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 capitalize">{currentPlatform} Analytics</h1>
              <p className="text-gray-600">Track and analyze your social media channels</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Platform:</span>
            <select
              value={currentPlatform}
              onChange={(e) => handlePlatformChange(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="youtube">YouTube</option>
              <option value="instagram">Instagram</option>
              <option value="twitter">Twitter</option>
              <option value="tiktok">TikTok</option>
            </select>
          </div>
        </div>

        {/* Platform Status */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-600">API Status:</span>
            {currentPlatform === 'youtube' ? (
              hasApiKey ? (
                <span className="flex items-center gap-1 text-green-600">
                  <CheckCircle size={14} />
                  Configured
                </span>
              ) : (
                <span className="flex items-center gap-1 text-red-600">
                  <AlertCircle size={14} />
                  Not Configured
                </span>
              )
            ) : (
              <span className="flex items-center gap-1 text-blue-600">
                <CheckCircle size={14} />
                Mock API
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-gray-600">Tracking:</span>
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
              {platformChannels.length} channels
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border p-1">
        <div className="flex space-x-1">
          {[
            { id: 'search', label: 'Search & Import', icon: Search },
            { id: 'imported', label: 'Imported Channels', icon: Users },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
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
            {currentPlatform === 'youtube' && !hasApiKey ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 mb-2">⚠️ YouTube API Not Configured</h4>
                <p className="text-yellow-800 text-sm mb-3">
                  To search YouTube channels, you need to configure your YouTube API key in the settings.
                </p>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 text-sm"
                >
                  Configure API
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Search Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Search for {currentPlatform.charAt(0).toUpperCase() + currentPlatform.slice(1)} Channels
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={handleInputChange}
                          placeholder={`Start typing ${currentPlatform} channel name...`}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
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
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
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
                    
                    {/* Search Status */}
                    <div className="flex items-center gap-2 text-sm mt-2">
                      {searchQuery.length > 0 && (
                        <>
                          {searchQuery.length < 2 ? (
                            <span className="text-gray-400">Type at least 2 characters to search</span>
                          ) : isSearching ? (
                            <span className="text-blue-600">🔍 Searching for channels...</span>
                          ) : showResults && searchResults.length > 0 ? (
                            <span className="text-green-600">✅ Found {searchResults.length} channels</span>
                          ) : showResults && searchResults.length === 0 ? (
                            <span className="text-gray-500">❌ No channels found</span>
                          ) : (
                            <span className="text-blue-600">💡 Press Enter or click Search</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Search Results */}
                {showResults && searchResults.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-medium text-gray-900">Search Results</h3>
                    {searchResults.map((channel) => (
                      <div key={channel.id} className="border border-gray-200 rounded-lg p-4 flex items-center gap-4">
                        <img
                          src={channel.thumbnail}
                          alt={channel.title}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 line-clamp-1">{channel.title}</h4>
                          <p className="text-sm text-gray-600 line-clamp-2 mt-1">{channel.description}</p>
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                            <span>ID: {channel.id}</span>
                            <span>•</span>
                            <span>Published: {new Date(channel.publishedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleImportChannel(channel)}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2 text-sm transition-colors"
                        >
                          <Plus size={14} />
                          Import
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Error Display */}
                {searchError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-red-800">
                      <AlertCircle size={16} />
                      <span className="font-medium">Search Error:</span>
                      <span>{searchError}</span>
                    </div>
                  </div>
                )}

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">🎯 Smart Search Features:</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• <strong>Live search:</strong> Results appear as you type (after 2+ characters)</li>
                    <li>• <strong>Quick find:</strong> Type partial names for instant results</li>
                    <li>• <strong>Smart suggestions:</strong> API finds relevant channels automatically</li>
                    <li>• <strong>Instant results:</strong> No need to click search button</li>
                    <li>• <strong>Real-time:</strong> 300ms delay for optimal performance</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'imported' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Imported Channels</h2>
            {platformChannels.length > 0 ? (
              <div className="grid gap-4">
                {platformChannels.map((channel) => (
                  <div key={channel.id} className="border border-gray-200 rounded-lg p-4 flex items-center gap-4">
                    <img
                      src={channel.thumbnail}
                      alt={channel.title}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 line-clamp-1">{channel.title}</h4>
                      <p className="text-sm text-gray-600 line-clamp-2 mt-1">{channel.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>ID: {channel.platformId}</span>
                        <span>•</span>
                        <span>Imported: {new Date(channel.importedAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          channel.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {channel.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleChannelSelect(channel.platformId)}
                        className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm flex items-center gap-2"
                      >
                        <BarChart3 size={14} />
                        View Analytics
                      </button>
                      <button
                        onClick={() => {
                          dispatch({
                            type: 'UPDATE_SOCIAL_CHANNEL',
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
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users size={24} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No channels imported yet</h3>
                <p className="text-gray-600 mb-4">
                  Start by searching for {currentPlatform} channels and importing them to track their performance.
                </p>
                <button
                  onClick={() => setActiveTab('search')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Search Channels
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Channel Analytics</h2>
              {currentPlatform === 'youtube' && !hasApiKey ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">⚠️ YouTube API Not Configured</h4>
                  <p className="text-yellow-800 text-sm">
                    To view YouTube analytics, you need to configure your YouTube API key in the settings.
                  </p>
                </div>
              ) : platformChannels.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BarChart3 size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No channels to analyze</h3>
                  <p className="text-gray-600 mb-4">
                    Import some {currentPlatform} channels first to view their analytics.
                  </p>
                  <button
                    onClick={() => setActiveTab('search')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Import Channels
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Channel Selection with Refresh Button */}
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Channel for Analytics
                      </label>
                      <select
                        value={selectedChannelId}
                        onChange={(e) => handleChannelSelect(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Choose a channel...</option>
                        {platformChannels.map((channel) => (
                          <option key={channel.id} value={channel.platformId}>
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
                            <RefreshCw size={16} />
                          )}
                          Refresh
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Analytics Display */}
                  {isLoadingAnalytics && (
                    <div className="text-center py-8">
                      <Loader2 size={32} className="animate-spin mx-auto mb-4 text-blue-600" />
                      <p className="text-gray-600">Loading analytics...</p>
                    </div>
                  )}

                  {analyticsError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-red-800">
                        <AlertCircle size={16} />
                        <span className="font-medium">Analytics Error:</span>
                        <span>{analyticsError}</span>
                      </div>
                    </div>
                  )}

                  {channelAnalytics && (
                    <div className="space-y-6">
                      {/* Current Stats */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Users size={20} className="text-blue-600" />
                            <span className="text-sm font-medium text-blue-900">Subscribers</span>
                          </div>
                          <p className="text-2xl font-bold text-blue-900">
                            {formatNumber(channelAnalytics.currentStats.subscriberCount)}
                          </p>
                        </div>
                        
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Eye size={20} className="text-green-600" />
                            <span className="text-sm font-medium text-green-900">Total Views</span>
                          </div>
                          <p className="text-2xl font-bold text-green-900">
                            {formatNumber(channelAnalytics.currentStats.viewCount)}
                          </p>
                        </div>
                        
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Video size={20} className="text-purple-600" />
                            <span className="text-sm font-medium text-purple-900">Videos</span>
                          </div>
                          <p className="text-2xl font-bold text-purple-900">
                            {formatNumber(channelAnalytics.currentStats.videoCount)}
                          </p>
                        </div>
                      </div>

                      {/* Changes Over Time */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900 mb-3">24 Hour Changes</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Subscribers</span>
                              <div className="flex items-center gap-2">
                                <span className={`font-medium ${
                                  channelAnalytics.changes24h.subscribers >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {formatChange(channelAnalytics.changes24h.subscribers)}
                                </span>
                                <span className="text-xs text-gray-500">
                                  ({calculatePercentageChange(channelAnalytics.currentStats.subscriberCount, channelAnalytics.changes24h.subscribers).toFixed(1)}%)
                                </span>
                                {channelAnalytics.changes24h.subscribers >= 0 ? (
                                  <TrendingUp size={14} className="text-green-600" />
                                ) : (
                                  <TrendingDown size={14} className="text-red-600" />
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Views</span>
                              <div className="flex items-center gap-2">
                                <span className={`font-medium ${
                                  channelAnalytics.changes24h.views >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {formatChange(channelAnalytics.changes24h.views)}
                                </span>
                                <span className="text-xs text-gray-500">
                                  ({calculatePercentageChange(channelAnalytics.currentStats.viewCount, channelAnalytics.changes24h.views).toFixed(1)}%)
                                </span>
                                {channelAnalytics.changes24h.views >= 0 ? (
                                  <TrendingUp size={14} className="text-green-600" />
                                ) : (
                                  <TrendingDown size={14} className="text-red-600" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900 mb-3">7 Day Changes</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Subscribers</span>
                              <div className="flex items-center gap-2">
                                <span className={`font-medium ${
                                  channelAnalytics.changes7d.subscribers >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {formatChange(channelAnalytics.changes7d.subscribers)}
                                </span>
                                <span className="text-xs text-gray-500">
                                  ({calculatePercentageChange(channelAnalytics.currentStats.subscriberCount, channelAnalytics.changes7d.subscribers).toFixed(1)}%)
                                </span>
                                {channelAnalytics.changes7d.subscribers >= 0 ? (
                                  <TrendingUp size={14} className="text-green-600" />
                                ) : (
                                  <TrendingDown size={14} className="text-red-600" />
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Views</span>
                              <div className="flex items-center gap-2">
                                <span className={`font-medium ${
                                  channelAnalytics.changes7d.views >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {formatChange(channelAnalytics.changes7d.views)}
                                </span>
                                <span className="text-xs text-gray-500">
                                  ({calculatePercentageChange(channelAnalytics.currentStats.viewCount, channelAnalytics.changes7d.views).toFixed(1)}%)
                                </span>
                                {channelAnalytics.changes7d.views >= 0 ? (
                                  <TrendingUp size={14} className="text-green-600" />
                                ) : (
                                  <TrendingDown size={14} className="text-red-600" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Top Videos */}
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-3">Top Videos (Last 7 Days)</h4>
                        <div className="space-y-3">
                          {channelAnalytics.topVideos.map((video, index) => (
                            <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <div className="w-16 h-12 bg-gray-200 rounded overflow-hidden">
                                <img
                                  src={video.thumbnail}
                                  alt={video.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h5 className="font-medium text-gray-900 line-clamp-1">{video.title}</h5>
                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                  <span className="flex items-center gap-1">
                                    <Eye size={14} />
                                    {formatNumber(video.views)} views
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
            <div className="space-y-6">
              {/* API Configuration */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-3">API Configuration</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      YouTube API Key
                    </label>
                    <input
                      type="text"
                      value={ENV_CONFIG.YOUTUBE_API_KEY || ''}
                      disabled
                      placeholder="Configure in env.ts file"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Update src/env.ts to configure your YouTube API key
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Status:</span>
                    {hasApiKey ? (
                      <span className="flex items-center gap-1 text-green-600 text-sm">
                        <CheckCircle size={14} />
                        Configured
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 text-sm">
                        <AlertCircle size={14} />
                        Not Configured
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Platform Information */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Platform Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['youtube', 'instagram', 'twitter', 'tiktok'].map((platform) => {
                    const Icon = PLATFORM_ICONS[platform as keyof typeof PLATFORM_ICONS];
                    const color = PLATFORM_COLORS[platform as keyof typeof PLATFORM_COLORS];
                    const channelCount = state.socialChannels.filter(ch => ch.platformId === platform).length;
                    
                    return (
                      <div key={platform} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                          style={{ backgroundColor: color }}
                        >
                          <Icon size={20} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 capitalize">{platform}</h4>
                          <p className="text-sm text-gray-600">{channelCount} channels</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          platform === 'youtube' && hasApiKey
                            ? 'bg-green-100 text-green-800'
                            : platform === 'youtube'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {platform === 'youtube' 
                            ? (hasApiKey ? 'API Ready' : 'API Required')
                            : 'Mock API'
                          }
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 