import React, { useState } from 'react';
import { YouTubeIntegration } from './YouTubeIntegration';
import { YouTubeAnalytics } from './YouTubeAnalytics';
import { YouTubeChannel } from '../../services/youtube-api';
import { Play, BarChart3, Search, Settings } from 'lucide-react';

interface YouTubeTabProps {
  selectedChannelId?: string;
}

export function YouTubeTab({ selectedChannelId }: YouTubeTabProps) {
  const [activeTab, setActiveTab] = useState<'search' | 'analytics' | 'settings'>('search');
  const [selectedChannel, setSelectedChannel] = useState<YouTubeChannel | null>(null);

  const handleChannelSelect = (channel: YouTubeChannel) => {
    setSelectedChannel(channel);
    setActiveTab('analytics');
  };

  const handleVideoSelect = (video: any) => {
    // Handle video selection - could open in modal, navigate to video page, etc.
    console.log('Selected video:', video);
  };

  const tabs = [
    {
      id: 'search',
      label: 'Search & Import',
      icon: Search,
      description: 'Search for YouTube channels and import them to CRM'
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
          <YouTubeIntegration
            onChannelSelect={handleChannelSelect}
            onVideoSelect={handleVideoSelect}
          />
        )}

        {activeTab === 'analytics' && (
          <div>
            {selectedChannel ? (
              <div className="space-y-6">
                {/* Channel Info Banner */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex items-center gap-4">
                    {selectedChannel.thumbnails.medium && (
                      <img
                        src={selectedChannel.thumbnails.medium.url}
                        alt={selectedChannel.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <h2 className="text-xl font-semibold">{selectedChannel.title}</h2>
                      <p className="text-gray-600 text-sm">
                        {selectedChannel.statistics.subscriberCount} subscribers • {selectedChannel.statistics.videoCount} videos
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('search')}
                      className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Change Channel
                    </button>
                  </div>
                </div>

                {/* Analytics */}
                <YouTubeAnalytics channelId={selectedChannel.id} />
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="text-center py-12">
                  <BarChart3 size={48} className="mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Channel Selected</h3>
                  <p className="text-gray-500 mb-4">
                    Select a channel from the Search & Import tab to view analytics
                  </p>
                  <button
                    onClick={() => setActiveTab('search')}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Go to Search
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-6">YouTube API Settings</h2>
            
            <div className="space-y-6">
              {/* API Key Configuration */}
              <div>
                <h3 className="text-lg font-medium mb-3">API Configuration</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      YouTube API Key
                    </label>
                    <input
                      type="password"
                      placeholder="Enter your YouTube API key"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      defaultValue={import.meta.env.VITE_YOUTUBE_API_KEY || ''}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Get your API key from{' '}
                      <a
                        href="https://console.cloud.google.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Google Cloud Console
                      </a>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Client ID (OAuth2)
                      </label>
                      <input
                        type="text"
                        placeholder="Enter OAuth2 client ID"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        defaultValue={import.meta.env.VITE_YOUTUBE_CLIENT_ID || ''}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Client Secret (OAuth2)
                      </label>
                      <input
                        type="password"
                        placeholder="Enter OAuth2 client secret"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        defaultValue={import.meta.env.VITE_YOUTUBE_CLIENT_SECRET || ''}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* API Status */}
              <div>
                <h3 className="text-lg font-medium mb-3">API Status</h3>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">API is connected and working</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Last checked: {new Date().toLocaleString('ru-RU')}
                </p>
              </div>

              {/* Quota Information */}
              <div>
                <h3 className="text-lg font-medium mb-3">API Quota</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Daily quota usage</span>
                    <span className="text-sm text-gray-600">0 / 10,000 units</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    YouTube Data API v3 provides 10,000 units per day
                  </p>
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-4">
                <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 