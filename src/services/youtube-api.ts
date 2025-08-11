import { google } from 'googleapis';
import { YOUTUBE_CONFIG, YOUTUBE_CHANNEL_FIELDS, YOUTUBE_VIDEO_FIELDS } from '../config/youtube';

// YouTube API types
export interface YouTubeChannel {
  id: string;
  title: string;
  description: string;
  customUrl?: string;
  publishedAt: string;
  thumbnails: {
    default?: { url: string; width: number; height: number };
    medium?: { url: string; width: number; height: number };
    high?: { url: string; width: number; height: number };
  };
  statistics: {
    subscriberCount: string;
    videoCount: string;
    viewCount: string;
  };
  relatedPlaylists?: {
    uploads: string;
    likes: string;
  };
}

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
  thumbnails: {
    default?: { url: string; width: number; height: number };
    medium?: { url: string; width: number; height: number };
    high?: { url: string; width: number; height: number };
  };
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  duration: string;
}

export interface YouTubeSearchResult {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
  thumbnails: {
    default?: { url: string; width: number; height: number };
    medium?: { url: string; width: number; height: number };
    high?: { url: string; width: number; height: number };
  };
}

export interface YouTubeAnalytics {
  channelId: string;
  date: string;
  views: number;
  subscribers: number;
  videos: number;
  engagement: number;
}

class YouTubeAPIService {
  private youtube: any;
  private isInitialized = false;

  constructor() {
    this.initializeAPI();
  }

  private initializeAPI() {
    try {
      if (YOUTUBE_CONFIG.API_KEY) {
        // Initialize with API key (for public data)
        this.youtube = google.youtube({
          version: 'v3',
          auth: YOUTUBE_CONFIG.API_KEY
        });
        this.isInitialized = true;
        console.log('YouTube API initialized with API key');
      } else {
        console.warn('YouTube API key not found. Some features may be limited.');
      }
    } catch (error) {
      console.error('Failed to initialize YouTube API:', error);
    }
  }

  /**
   * Get channel information by channel ID or username
   */
  async getChannelInfo(identifier: string): Promise<YouTubeChannel | null> {
    if (!this.isInitialized) {
      throw new Error('YouTube API not initialized');
    }

    try {
      const response = await this.youtube.channels.list({
        part: YOUTUBE_CHANNEL_FIELDS.join(','),
        id: identifier.startsWith('UC') ? identifier : undefined,
        forUsername: identifier.startsWith('UC') ? undefined : identifier,
        maxResults: 1
      });

      if (response.data.items && response.data.items.length > 0) {
        const channel = response.data.items[0];
        return this.mapChannelData(channel);
      }

      return null;
    } catch (error) {
      console.error('Error fetching channel info:', error);
      throw new Error(`Failed to fetch channel info: ${error.message}`);
    }
  }

  /**
   * Search for channels by query
   */
  async searchChannels(query: string, maxResults: number = 10): Promise<YouTubeChannel[]> {
    if (!this.isInitialized) {
      throw new Error('YouTube API not initialized');
    }

    try {
      const response = await this.youtube.search.list({
        part: 'snippet',
        q: query,
        type: 'channel',
        maxResults,
        order: 'relevance'
      });

      if (response.data.items) {
        const channelIds = response.data.items.map((item: any) => item.id.channelId);
        const channelsResponse = await this.youtube.channels.list({
          part: YOUTUBE_CHANNEL_FIELDS.join(','),
          id: channelIds.join(',')
        });

        return channelsResponse.data.items.map((channel: any) => this.mapChannelData(channel));
      }

      return [];
    } catch (error) {
      console.error('Error searching channels:', error);
      throw new Error(`Failed to search channels: ${error.message}`);
    }
  }

  /**
   * Get videos from a channel
   */
  async getChannelVideos(channelId: string, maxResults: number = 20): Promise<YouTubeVideo[]> {
    if (!this.isInitialized) {
      throw new Error('YouTube API not initialized');
    }

    try {
      // First get the uploads playlist ID
      const channelResponse = await this.youtube.channels.list({
        part: 'contentDetails',
        id: channelId
      });

      if (!channelResponse.data.items || channelResponse.data.items.length === 0) {
        throw new Error('Channel not found');
      }

      const uploadsPlaylistId = channelResponse.data.items[0].contentDetails.relatedPlaylists.uploads;

      // Get videos from uploads playlist
      const videosResponse = await this.youtube.playlistItems.list({
        part: 'snippet',
        playlistId: uploadsPlaylistId,
        maxResults
      });

      if (videosResponse.data.items) {
        const videoIds = videosResponse.data.items.map((item: any) => item.snippet.resourceId.videoId);
        
        // Get detailed video information
        const videoDetailsResponse = await this.youtube.videos.list({
          part: YOUTUBE_VIDEO_FIELDS.join(','),
          id: videoIds.join(',')
        });

        return videoDetailsResponse.data.items.map((video: any) => this.mapVideoData(video));
      }

      return [];
    } catch (error) {
      console.error('Error fetching channel videos:', error);
      throw new Error(`Failed to fetch channel videos: ${error.message}`);
    }
  }

  /**
   * Get video information by video ID
   */
  async getVideoInfo(videoId: string): Promise<YouTubeVideo | null> {
    if (!this.isInitialized) {
      throw new Error('YouTube API not initialized');
    }

    try {
      const response = await this.youtube.videos.list({
        part: YOUTUBE_VIDEO_FIELDS.join(','),
        id: videoId
      });

      if (response.data.items && response.data.items.length > 0) {
        return this.mapVideoData(response.data.items[0]);
      }

      return null;
    } catch (error) {
      console.error('Error fetching video info:', error);
      throw new Error(`Failed to fetch video info: ${error.message}`);
    }
  }

  /**
   * Search for videos
   */
  async searchVideos(query: string, maxResults: number = 20): Promise<YouTubeSearchResult[]> {
    if (!this.isInitialized) {
      throw new Error('YouTube API not initialized');
    }

    try {
      const response = await this.youtube.search.list({
        part: 'snippet',
        q: query,
        type: 'video',
        maxResults,
        order: 'relevance'
      });

      if (response.data.items) {
        return response.data.items.map((item: any) => this.mapSearchResult(item));
      }

      return [];
    } catch (error) {
      console.error('Error searching videos:', error);
      throw new Error(`Failed to search videos: ${error.message}`);
    }
  }

  /**
   * Get channel analytics (mock data for now, would need OAuth2 for real analytics)
   */
  async getChannelAnalytics(channelId: string, days: number = 30): Promise<YouTubeAnalytics[]> {
    // This would require OAuth2 authentication and YouTube Analytics API
    // For now, return mock data
    const mockData: YouTubeAnalytics[] = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      mockData.push({
        channelId,
        date: date.toISOString().split('T')[0],
        views: Math.floor(Math.random() * 10000) + 1000,
        subscribers: Math.floor(Math.random() * 100) + 50,
        videos: Math.floor(Math.random() * 5) + 1,
        engagement: Math.random() * 0.1 + 0.02
      });
    }

    return mockData;
  }

  /**
   * Extract channel ID from various YouTube URL formats
   */
  extractChannelId(url: string): string | null {
    const patterns = [
      /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/@([a-zA-Z0-9_-]+)/,
      /youtube\.com\/user\/([a-zA-Z0-9_-]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  /**
   * Extract video ID from YouTube URL
   */
  extractVideoId(url: string): string | null {
    const patterns = [
      /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
      /youtu\.be\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  private mapChannelData(channel: any): YouTubeChannel {
    return {
      id: channel.id,
      title: channel.snippet.title,
      description: channel.snippet.description,
      customUrl: channel.snippet.customUrl,
      publishedAt: channel.snippet.publishedAt,
      thumbnails: channel.snippet.thumbnails,
      statistics: {
        subscriberCount: channel.statistics?.subscriberCount || '0',
        videoCount: channel.statistics?.videoCount || '0',
        viewCount: channel.statistics?.viewCount || '0'
      },
      relatedPlaylists: channel.contentDetails?.relatedPlaylists
    };
  }

  private mapVideoData(video: any): YouTubeVideo {
    return {
      id: video.id,
      title: video.snippet.title,
      description: video.snippet.description,
      publishedAt: video.snippet.publishedAt,
      channelId: video.snippet.channelId,
      channelTitle: video.snippet.channelTitle,
      thumbnails: video.snippet.thumbnails,
      statistics: {
        viewCount: video.statistics?.viewCount || '0',
        likeCount: video.statistics?.likeCount || '0',
        commentCount: video.statistics?.commentCount || '0'
      },
      duration: video.contentDetails?.duration || 'PT0S'
    };
  }

  private mapSearchResult(item: any): YouTubeSearchResult {
    return {
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      publishedAt: item.snippet.publishedAt,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
      thumbnails: item.snippet.thumbnails
    };
  }

  /**
   * Check if the API is properly initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Check channel status and get detailed information
   */
  async checkChannelStatus(channelId: string): Promise<{
    status: 'active' | 'inactive' | 'suspended' | 'banned' | 'disabled';
    statusReason?: string;
    isAvailable: boolean;
    error?: string;
  }> {
    if (!this.isInitialized) {
      throw new Error('YouTube API not initialized');
    }

    try {
      const response = await this.youtube.channels.list({
        part: 'snippet,statistics,status',
        id: channelId
      });

      if (response.data.items && response.data.items.length > 0) {
        const channel = response.data.items[0];
        const status = channel.status;
        
        // Check if channel is available
        if (status.privacyStatus === 'private') {
          return {
            status: 'inactive',
            statusReason: 'Канал является приватным',
            isAvailable: false
          };
        }
        
        if (status.madeForKids === true) {
          return {
            status: 'active',
            statusReason: 'Канал для детей',
            isAvailable: true
          };
        }

        // Check if channel has any restrictions
        if (status.uploadStatus === 'rejected') {
          return {
            status: 'suspended',
            statusReason: 'Загрузка контента отклонена',
            isAvailable: false
          };
        }

        return {
          status: 'active',
          isAvailable: true
        };
      } else {
        return {
          status: 'banned',
          statusReason: 'Канал не найден или заблокирован',
          isAvailable: false
        };
      }
    } catch (error: any) {
      // Check specific error codes
      if (error.code === 403) {
        return {
          status: 'suspended',
          statusReason: 'Доступ к каналу ограничен',
          isAvailable: false,
          error: error.message
        };
      }
      
      if (error.code === 404) {
        return {
          status: 'banned',
          statusReason: 'Канал удален или заблокирован',
          isAvailable: false,
          error: error.message
        };
      }

      return {
        status: 'disabled',
        statusReason: 'Ошибка при проверке статуса',
        isAvailable: false,
        error: error.message
      };
    }
  }

  /**
   * Get API quota information (if available)
   */
  async getQuotaInfo(): Promise<{ used: number; limit: number } | null> {
    // YouTube API doesn't provide quota info in the response
    // This would need to be tracked manually or through Google Cloud Console
    return null;
  }
}

// Export singleton instance
export const youtubeAPI = new YouTubeAPIService();
export default youtubeAPI; 