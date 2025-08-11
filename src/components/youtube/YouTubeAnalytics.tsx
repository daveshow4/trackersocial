import React, { useState, useEffect } from 'react';
import { youtubeAPI, YouTubeAnalytics as YouTubeAnalyticsData } from '../../services/youtube-api';
import { TrendingUp, TrendingDown, Users, Eye, Play, BarChart3, Calendar } from 'lucide-react';

interface YouTubeAnalyticsProps {
  channelId?: string;
  days?: number;
}

export function YouTubeAnalytics({ channelId, days = 30 }: YouTubeAnalyticsProps) {
  const [analytics, setAnalytics] = useState<YouTubeAnalyticsData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<number>(days);

  useEffect(() => {
    if (channelId) {
      loadAnalytics(channelId, selectedPeriod);
    }
  }, [channelId, selectedPeriod]);

  const loadAnalytics = async (id: string, period: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await youtubeAPI.getChannelAnalytics(id, period);
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateGrowth = (current: number, previous: number): { value: number; percentage: number; isPositive: boolean } => {
    if (previous === 0) return { value: current, percentage: 100, isPositive: true };
    
    const change = current - previous;
    const percentage = (change / previous) * 100;
    
    return {
      value: Math.abs(change),
      percentage: Math.abs(percentage),
      isPositive: change >= 0
    };
  };

  const getLatestMetrics = () => {
    if (analytics.length === 0) return null;
    
    const latest = analytics[analytics.length - 1];
    const previous = analytics.length > 1 ? analytics[analytics.length - 2] : null;
    
    if (!previous) return { latest, growth: null };
    
    return {
      latest,
      growth: {
        views: calculateGrowth(latest.views, previous.views),
        subscribers: calculateGrowth(latest.subscribers, previous.subscribers),
        videos: calculateGrowth(latest.videos, previous.videos),
        engagement: calculateGrowth(latest.engagement, previous.engagement)
      }
    };
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatPercentage = (num: number) => {
    return num.toFixed(1) + '%';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      month: 'short',
      day: 'numeric'
    });
  };

  const metrics = getLatestMetrics();

  if (!channelId) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="text-center py-8 text-gray-500">
          <BarChart3 size={48} className="mx-auto mb-4 text-gray-300" />
          <p>Select a channel to view analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">YouTube Analytics</h2>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-500" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(Number(e.target.value))}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last year</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="text-red-600 bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}
      </div>

      {/* Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Views */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(metrics.latest.views)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye size={20} className="text-blue-600" />
              </div>
            </div>
            {metrics.growth && (
              <div className="flex items-center gap-2 mt-2">
                {metrics.growth.views.isPositive ? (
                  <TrendingUp size={16} className="text-green-500" />
                ) : (
                  <TrendingDown size={16} className="text-red-500" />
                )}
                <span className={`text-sm ${metrics.growth.views.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.growth.views.isPositive ? '+' : '-'}{formatNumber(metrics.growth.views.value)} ({formatPercentage(metrics.growth.views.percentage)})
                </span>
              </div>
            )}
          </div>

          {/* Subscribers */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Subscribers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(metrics.latest.subscribers)}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Users size={20} className="text-green-600" />
              </div>
            </div>
            {metrics.growth && (
              <div className="flex items-center gap-2 mt-2">
                {metrics.growth.subscribers.isPositive ? (
                  <TrendingUp size={16} className="text-green-500" />
                ) : (
                  <TrendingDown size={16} className="text-red-500" />
                )}
                <span className={`text-sm ${metrics.growth.subscribers.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.growth.subscribers.isPositive ? '+' : '-'}{formatNumber(metrics.growth.subscribers.value)} ({formatPercentage(metrics.growth.subscribers.percentage)})
                </span>
              </div>
            )}
          </div>

          {/* Videos */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Videos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(metrics.latest.videos)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Play size={20} className="text-purple-600" />
              </div>
            </div>
            {metrics.growth && (
              <div className="flex items-center gap-2 mt-2">
                {metrics.growth.videos.isPositive ? (
                  <TrendingUp size={16} className="text-green-500" />
                ) : (
                  <TrendingDown size={16} className="text-red-500" />
                )}
                <span className={`text-sm ${metrics.growth.videos.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.growth.videos.isPositive ? '+' : '-'}{formatNumber(metrics.growth.videos.value)} ({formatPercentage(metrics.growth.videos.percentage)})
                </span>
              </div>
            )}
          </div>

          {/* Engagement */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Engagement Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatPercentage(metrics.latest.engagement * 100)}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <BarChart3 size={20} className="text-orange-600" />
              </div>
            </div>
            {metrics.growth && (
              <div className="flex items-center gap-2 mt-2">
                {metrics.growth.engagement.isPositive ? (
                  <TrendingUp size={16} className="text-green-500" />
                ) : (
                  <TrendingDown size={16} className="text-red-500" />
                )}
                <span className={`text-sm ${metrics.growth.engagement.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.growth.engagement.isPositive ? '+' : '-'}{formatPercentage(metrics.growth.engagement.percentage)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Charts */}
      {analytics.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Views Trend */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4">Views Trend</h3>
            <div className="h-64 flex items-end justify-between gap-1">
              {analytics.map((data, index) => {
                const maxViews = Math.max(...analytics.map(a => a.views));
                const height = (data.views / maxViews) * 100;
                
                return (
                  <div key={data.date} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-blue-500 rounded-t-sm transition-all duration-300 hover:bg-blue-600"
                      style={{ height: `${height}%` }}
                      title={`${formatDate(data.date)}: ${formatNumber(data.views)} views`}
                    />
                    <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                      {formatDate(data.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subscribers Trend */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4">Subscribers Trend</h3>
            <div className="h-64 flex items-end justify-between gap-1">
              {analytics.map((data, index) => {
                const maxSubs = Math.max(...analytics.map(a => a.subscribers));
                const height = (data.subscribers / maxSubs) * 100;
                
                return (
                  <div key={data.date} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-green-500 rounded-t-sm transition-all duration-300 hover:bg-green-600"
                      style={{ height: `${height}%` }}
                      title={`${formatDate(data.date)}: ${formatNumber(data.subscribers)} subscribers`}
                    />
                    <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                      {formatDate(data.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading analytics...</p>
          </div>
        </div>
      )}
    </div>
  );
} 