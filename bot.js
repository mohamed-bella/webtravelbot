import makeWASocket, { 
  DisconnectReason, 
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { BOT_CONFIG } from './config.js';
import pino from 'pino';

const logger = pino({ level: 'silent' });

// Path to store first-time users
const firstTimeUsersPath = './data/firstTimeUsers.json';

// Ensure data directory exists
if (!existsSync('./data')) {
  console.log('Creating data directory...');
  import('fs').then(fs => {
    fs.mkdirSync('./data', { recursive: true });
  });
}

// Function to read first-time users
function getFirstTimeUsers() {
  if (existsSync(firstTimeUsersPath)) {
    return JSON.parse(readFileSync(firstTimeUsersPath, 'utf-8'));
  }
  return {};
}

// Function to save first-time users
function saveFirstTimeUsers(users) {
  writeFileSync(firstTimeUsersPath, JSON.stringify(users, null, 2));
}

let pairingCodeRequested = false;

// Main bot function
async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth');
  const { version } = await fetchLatestBaileysVersion();
  
  const sock = makeWASocket({
    version,
    logger,
    auth: state,
    printQRInTerminal: false,
    markOnlineOnConnect: false
  });

  // Handle connection updates
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;
    
    // Request pairing code when QR is ready
    if (qr && !pairingCodeRequested) {
      pairingCodeRequested = true;
      const phoneNumber = BOT_CONFIG.BOT_NUMBER;
      
      console.log('\n' + '='.repeat(50));
      console.log('WhatsApp Pairing Code');
      console.log('='.repeat(50));
      console.log('Requesting pairing code for:', phoneNumber);
      
      try {
        const code = await sock.requestPairingCode(phoneNumber);
        console.log('\n✅ PAIRING CODE:', code);
        console.log('\nEnter this code in WhatsApp:');
        console.log('1. Open WhatsApp on your phone');
        console.log('2. Go to Settings → Linked Devices');
        console.log('3. Tap "Link a Device"');
        console.log('4. Tap "Link with phone number instead"');
        console.log('5. Enter the code above');
        console.log('='.repeat(50) + '\n');
      } catch (err) {
        console.error('❌ Error requesting pairing code:', err.message);
        pairingCodeRequested = false;
      }
    }

    if (connection === 'open') {
      console.log('\n✅ Bot connected successfully!');
      console.log(`📱 Bot Number: ${BOT_CONFIG.BOT_NUMBER}`);
      console.log('🤖 Bot is now listening for messages...\n');
      pairingCodeRequested = false;
    } else if (connection === 'close') {
      pairingCodeRequested = false;
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      
      if (statusCode === DisconnectReason.loggedOut) {
        console.log('❌ Logged out. Delete auth folder and restart.');
      } else {
        console.log('🔄 Reconnecting...');
        setTimeout(() => startBot(), 3000);
      }
    }
  });

  // Save credentials
  sock.ev.on('creds.update', saveCreds);

  // Handle incoming messages
  sock.ev.on('messages.upsert', async (m) => {
    const message = m.messages[0];

    // Ignore messages from the bot itself
    if (message.key.fromMe) return;

    // Ignore status updates
    if (message.key.remoteJid === 'status@broadcast') return;

    const sender = message.key.remoteJid;
    const messageText = message.message?.conversation || 
                        message.message?.extendedTextMessage?.text || 
                        '';

    console.log(`\n💬 Message from ${sender}: ${messageText}`);

    // Check if this is a first-time user
    const firstTimeUsers = getFirstTimeUsers();
    const isFirstTime = !firstTimeUsers[sender];

    if (isFirstTime) {
      try {
        console.log(`🎉 First-time user detected: ${sender}`);
        
        // Read and send audio file
        const audioPath = './assets/reply.mp3';
        
        if (existsSync(audioPath)) {
          const audioBuffer = readFileSync(audioPath);
          
          await sock.sendMessage(sender, {
            audio: audioBuffer,
            mimetype: 'audio/mpeg',
            ptt: true, // Send as voice note
          });

          console.log(`✅ Audio sent to ${sender}`);
          
          // Mark user as not first-time anymore
          firstTimeUsers[sender] = {
            firstMessageAt: new Date().toISOString(),
            audioSent: true
          };
          saveFirstTimeUsers(firstTimeUsers);
        } else {
          console.error(`❌ Audio file not found at ${audioPath}`);
          console.log('📁 Please add reply.mp3 to the assets folder.');
        }
      } catch (err) {
        console.error('❌ Error sending audio:', err.message);
      }
    } else {
      console.log(`ℹ️ Not a first-time user. Audio not sent.`);
    }
  });
}

// Start the bot
console.log('🚀 Starting WhatsApp Bot...\n');
startBot().catch(console.error);
