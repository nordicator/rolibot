# Rolimon Price Alert Bot

A Discord bot that sends alerts when Rolimon item prices cross a target.
Designed for Roblox item traders to track RAP, Rolimon Value, and Best Price.

## Features
- Crossing-only price alerts
- Automatic re-arming for multiple alerts
- Track RAP, Rolimon Value, and Best Price
- /list shows item link, image, current price, and alert target
- Prevents invalid watches (no value or no listings)

## Requirements
- Node.js 20 or newer
- A Discord bot token
- A Discord server

## Setup

Clone the repository and install dependencies:
```bash
git clone https://github.com/YOUR_USERNAME/rolibot.git
cd rolibot
npm install
```

Create the environment file from the example:
```bash
cp .env.example .env
```

Set the following values in .env:
```env
BOT_TOKEN=
CLIENT_ID=
GUILD_ID=
POLL_SECONDS=120
```

Register slash commands:
```bash
npm run register
```

Start the bot:
```bash
npm start
```

## Commands

Create a watch:
```
/watch item:<link or id> metric:<rap | value | best price> target:<number> direction:<above | below>
```

List active watches:
```
/list
```

Modify an existing watch:
```
/modify id:<watchId> metric:<optional> target:<optional> direction:<optional>
```

Remove a watch:
```
/unwatch id:<watchId>
```

## Notes
- Rolimon Value tracking is blocked when Rolimon returns -1
- Best Price requires active reseller listings
- Data is stored locally using SQLite (rolibot.sqlite)

## Disclaimer
This project is not affiliated with Rolimon or Roblox.
