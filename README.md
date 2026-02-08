# rolibot v4

Adds **Best Price** tracking (lowest reseller price) in addition to RAP and Rolimon Value.

## Metrics
- rap
- value (blocked when Rolimon returns -1 / no value assigned)
- best_price (Roblox resale lowest price; blocked when not resellable / unavailable)

## Setup
Use Node 20.
- npm install
- cp .env.example .env (fill BOT_TOKEN, CLIENT_ID, GUILD_ID)
- npm run register
- npm start
