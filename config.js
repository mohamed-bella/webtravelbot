/**
 * Configuration file for WhatsApp Audio Bot
 * Customize these settings to match your needs
 */

export const BOT_CONFIG = {
  // Bot Information
  BOT_NUMBER: '212646832177',
  BOT_NAME: 'Audio Reply Bot',
  
  // Audio Settings
  AUDIO_FILE_PATH: './assets/reply.mp3',
  AUDIO_SEND_AS_VOICE_NOTE: true, // true = voice note, false = audio file
  
  // File Paths
  AUTH_PATH: './auth',
  DATA_PATH: './data',
  FIRST_TIME_USERS_FILE: './data/firstTimeUsers.json',
  
  // Features
  SEND_TO_FIRST_TIME_USERS_ONLY: true,
  TRACK_FIRST_TIME_USERS: true,
  
  // Logging
  LOG_MESSAGES: true,
  LOG_LEVEL: 'info', // 'debug', 'info', 'warn', 'error'
  
  // Connection Settings
  RECONNECT_ON_DISCONNECT: true,
  RECONNECT_DELAY_MS: 3000,
  
  // Browser Info (for WhatsApp)
  BROWSER_NAME: 'Chrome',
  BROWSER_PLATFORM: 'ubuntu',
};

/**
 * Easily switch between configurations
 * Usage: import { getConfig } from './config.js'
 *        const config = getConfig('production');
 */
export function getConfig(environment = 'development') {
  return BOT_CONFIG;
}

// Export for easy destructuring
export const {
  BOT_NUMBER,
  BOT_NAME,
  AUDIO_FILE_PATH,
  AUDIO_SEND_AS_VOICE_NOTE,
  AUTH_PATH,
  DATA_PATH,
  FIRST_TIME_USERS_FILE,
  SEND_TO_FIRST_TIME_USERS_ONLY,
  TRACK_FIRST_TIME_USERS,
  LOG_MESSAGES,
  LOG_LEVEL,
  RECONNECT_ON_DISCONNECT,
  RECONNECT_DELAY_MS,
  BROWSER_NAME,
  BROWSER_PLATFORM,
} = BOT_CONFIG;
