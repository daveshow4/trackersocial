import React, { useState, useEffect } from 'react';
import { youtubeAPI, YouTubeChannel, YouTubeVideo } from '../../services/youtube-api';
import { Search, Play, Users, Eye, ThumbsUp, MessageCircle, Calendar, ExternalLink } from 'lucide-react';

interface YouTubeIntegrationProps {
  onChannelSelect?: (channel: YouTubeChannel) => void;
  onVideoSelect?: (video: YouTubeVideo) => void;
}

export function YouTubeIntegration({ onChannelSelect, onVideoSelect }: YouTubeIntegrationProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'channel' | 'video'>('channel');
  const [searchResults, setSearchResults] = useState<YouTubeChannel[] | YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<YouTubeChannel | null>(null);
  const [channelVideos, setChannelVideos] = useState<YouTubeVideo[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);
    setSearchResults([]);

    try {
      if (searchType === 'channel') {
        const channels = await youtubeAPI.searchChannels(searchQuery, 10);
        setSearchResults(channels);
      } else {
        const videos = await youtubeAPI.searchVideos(searchQuery, 20);
        setSearchResults(videos);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChannelSelect = async (channel: YouTubeChannel) => {
    setSelectedChannel(channel);
    setIsLoadingVideos(true);
    setChannelVideos([]);

    try {
      const videos = await youtubeAPI.getChannelVideos(channel.id, 10);
      setChannelVideos(videos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load channel videos');
    } finally {
      setIsLoadingVideos(false);
    }
  };

  const handleAddToCRM = (channel: YouTubeChannel) => {
    if (onChannelSelect) {
      onChannelSelect(channel);
    }
  };

  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1000000) {
      return (n / 1000000).toFixed(1) + 'M';
    } else if (n >= 1000) {
      return (n / 1000).toFixed(1) + 'K';
    }
    return n.toString();
  };

  const formatDuration = (duration: string) => {
    // Parse ISO 8601 duration format (PT4M13S -> 4:13)
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return duration;
    
    const hours = match[1] ? parseInt(match[1].slice(0, -1)) : 0;
    const minutes = match[2] ? parseInt(match[2].slice(0, -1)) : 0;
    const seconds = match[3] ? parseInt(match[3].slice(0, -1)) : 0;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold mb-4">YouTube Integration</h2>
        
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search for channels or videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value as 'channel' | 'video')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="channel">Channels</option>
            <option value="video">Videos</option>
          </select>
          <button
            onClick={handleSearch}
            disabled={isLoading || !searchQuery.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Search size={16} />
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {error && (
          <div className="text-red-600 bg-red-50 p-3 rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4">
            Search Results ({searchResults.length})
          </h3>
          
          <div className="grid gap-4">
            {searchResults.map((result) => (
              <div
                key={result.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => {
                  if (searchType === 'channel') {
                    handleChannelSelect(result as YouTubeChannel);
                  }
                }}
              >
                {searchType === 'channel' ? (
                  <ChannelCard channel={result as YouTubeChannel} onAddToCRM={handleAddToCRM} />
                ) : (
                  <VideoCard video={result as YouTubeVideo} onSelect={onVideoSelect} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Channel Details */}
      {selectedChannel && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-semibold">Channel: {selectedChannel.title}</h3>
            <button
              onClick={() => handleAddToCRM(selectedChannel)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Users size={16} />
              Add to CRM
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Channel Info */}
            <div>
              <div className="flex items-center gap-4 mb-4">
                {selectedChannel.thumbnails.medium && (
                  <img
                    src={selectedChannel.thumbnails.medium.url}
                    alt={selectedChannel.title}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                )}
                <div>
                  <h4 className="font-semibold">{selectedChannel.title}</h4>
                  <p className="text-gray-600 text-sm">
                    Published: {formatDate(selectedChannel.publishedAt)}
                  </p>
                  {selectedChannel.customUrl && (
                    <a
                      href={`https://youtube.com/${selectedChannel.customUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm flex items-center gap-1"
                    >
                      <ExternalLink size={14} />
                      {selectedChannel.customUrl}
                    </a>
                  )}
                </div>
              </div>

              <p className="text-gray-700 mb-4">{selectedChannel.description}</p>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {formatNumber(selectedChannel.statistics.subscriberCount)}
                  </div>
                  <div className="text-sm text-gray-600">Subscribers</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {formatNumber(selectedChannel.statistics.videoCount)}
                  </div>
                  <div className="text-sm text-gray-600">Videos</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {formatNumber(selectedChannel.statistics.viewCount)}
                  </div>
                  <div className="text-sm text-gray-600">Views</div>
                </div>
              </div>
            </div>

            {/* Channel Videos */}
            <div>
              <h4 className="font-semibold mb-3">Recent Videos</h4>
              {isLoadingVideos ? (
                <div className="text-center py-8 text-gray-500">Loading videos...</div>
              ) : channelVideos.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {channelVideos.map((video) => (
                    <div
                      key={video.id}
                      className="flex gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => onVideoSelect?.(video)}
                    >
                      {video.thumbnails.default && (
                        <img
                          src={video.thumbnails.default.url}
                          alt={video.title}
                          className="w-16 h-12 rounded object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-sm truncate">{video.title}</h5>
                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Eye size={12} />
                            {formatNumber(video.statistics.viewCount)}
                          </span>
                          <span className="flex items-center gap-1">
                            <ThumbsUp size={12} />
                            {formatNumber(video.statistics.likeCount)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle size={12} />
                            {formatNumber(video.statistics.commentCount)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Play size={12} />
                            {formatDuration(video.duration)}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {formatDate(video.publishedAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">No videos found</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Channel Card Component
function ChannelCard({ channel, onAddToCRM }: { channel: YouTubeChannel; onAddToCRM: (channel: YouTubeChannel) => void }) {
  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1000000) {
      return (n / 1000000).toFixed(1) + 'M';
    } else if (n >= 1000) {
      return (n / 1000).toFixed(1) + 'K';
    }
    return n.toString();
  };

  return (
    <div className="flex items-center gap-4">
      {channel.thumbnails.medium && (
        <img
          src={channel.thumbnails.medium.url}
          alt={channel.title}
          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold truncate">{channel.title}</h4>
        <p className="text-gray-600 text-sm truncate">{channel.description}</p>
        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Users size={14} />
            {formatNumber(channel.statistics.subscriberCount)} subscribers
          </span>
          <span className="flex items-center gap-1">
            <Play size={14} />
            {formatNumber(channel.statistics.videoCount)} videos
          </span>
          <span className="flex items-center gap-1">
            <Eye size={14} />
            {formatNumber(channel.statistics.viewCount)} views
          </span>
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onAddToCRM(channel);
        }}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 flex-shrink-0"
      >
        <Users size={16} />
        Add
      </button>
    </div>
  );
}

// Video Card Component
function VideoCard({ video, onSelect }: { video: YouTubeVideo; onSelect?: (video: YouTubeVideo) => void }) {
  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1000000) {
      return (n / 1000000).toFixed(1) + 'M';
    } else if (n >= 1000) {
      return (n / 1000).toFixed(1) + 'K';
    }
    return n.toString();
  };

  const formatDuration = (duration: string) => {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return duration;
    
    const hours = match[1] ? parseInt(match[1].slice(0, -1)) : 0;
    const minutes = match[2] ? parseInt(match[2].slice(0, -1)) : 0;
    const seconds = match[3] ? parseInt(match[3].slice(0, -1)) : 0;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-4">
      {video.thumbnails.medium && (
        <img
          src={video.thumbnails.medium.url}
          alt={video.title}
          className="w-20 h-15 rounded-lg object-cover flex-shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold truncate">{video.title}</h4>
        <p className="text-gray-600 text-sm truncate">{video.channelTitle}</p>
        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Eye size={14} />
            {formatNumber(video.statistics.viewCount)} views
          </span>
          <span className="flex items-center gap-1">
            <ThumbsUp size={14} />
            {formatNumber(video.statistics.likeCount)} likes
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle size={14} />
            {formatNumber(video.statistics.commentCount)} comments
          </span>
          <span className="flex items-center gap-1">
            <Play size={14} />
            {formatDuration(video.duration)}
          </span>
        </div>
      </div>
    </div>
  );
} 