// YouTube API Configuration
// Get these values from Google Cloud Console: https://console.cloud.google.com/
export const ENV_CONFIG = {
  // YouTube API Configuration
  YOUTUBE_API_KEY: 'AIzaSyArHvdvWJX2zwUyfhgEWZl7ZeYHJe5IBXo',
  YOUTUBE_CLIENT_ID: 'your_oauth2_client_id_here',
  YOUTUBE_CLIENT_SECRET: 'your_oauth2_client_secret_here',
  
  // Optional: Analytics API (requires OAuth2)
  YOUTUBE_ANALYTICS_ENABLED: false,
  
  // API endpoints
  API_BASE_URL: 'http://localhost:3000/api',
  
  // App configuration
  APP_NAME: 'CRM YouTube',
  APP_VERSION: '1.0.0'
};

// To use this configuration:
// 1. Replace the placeholder values with your actual API keys
// 2. Import and use in your application 