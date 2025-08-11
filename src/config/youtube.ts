import { ENV_CONFIG } from '../env';

export const YOUTUBE_CONFIG = {
  // YouTube Data API v3 configuration
  API_KEY: ENV_CONFIG.YOUTUBE_API_KEY || '',
  CLIENT_ID: ENV_CONFIG.YOUTUBE_CLIENT_ID || '',
  CLIENT_SECRET: ENV_CONFIG.YOUTUBE_CLIENT_SECRET || '',
  
  // API endpoints
  BASE_URL: 'https://www.googleapis.com/youtube/v3',
  
  // Scopes for OAuth2
  SCOPES: [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/youtube.force-ssl'
  ],
  
  // Default parameters
  DEFAULT_PARAMS: {
    part: 'snippet,statistics,contentDetails',
    maxResults: 50
  }
};

export const YOUTUBE_CHANNEL_FIELDS = [
  'id',
  'snippet.title',
  'snippet.description',
  'snippet.thumbnails',
  'snippet.customUrl',
  'snippet.publishedAt',
  'statistics.subscriberCount',
  'statistics.videoCount',
  'statistics.viewCount',
  'contentDetails.relatedPlaylists'
];

export const YOUTUBE_VIDEO_FIELDS = [
  'id',
  'snippet.title',
  'snippet.description',
  'snippet.thumbnails',
  'snippet.publishedAt',
  'snippet.channelId',
  'snippet.channelTitle',
  'statistics.viewCount',
  'statistics.likeCount',
  'statistics.commentCount',
  'contentDetails.duration'
]; 