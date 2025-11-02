# WhatsApp Audio Bot

## Setup
```bash
npm install
```

## Config
Edit `config.js`:
- Set `BOT_NUMBER` to your number (format: `212646832177`)
- Audio file path: `./assets/reply.mp3`

## Run
```bash
npm start
```

Bot will display pairing code - enter it in WhatsApp (Settings → Linked Devices → Link a Device)

## How It Works
- First message from user → sends audio
- Subsequent messages → no audio (tracked in `data/firstTimeUsers.json`)

