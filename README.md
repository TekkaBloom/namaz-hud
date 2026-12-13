# Namaz HUD — Taraweeh Live HUD (NoorHUD)

A spatial, calm, AR-inspired live prayer HUD built for the **Ramadan Global Buildathon 2026 (Quran Foundation Track)**.

Helps Muslims, reverts, non-Arabic speakers, and congregations follow Taraweeh, Witr, Daily Fard, Eid, and Janazah prayers **ayah by ayah** in real time — with zero login wall.

## Key Features

- **Official Quran Foundation Content API v4:**
  - Authentic Uthmani script, official phonetic transliteration, and verse-by-verse recitation audio (Mishary Rashid Alafasy).
  - Supports **19 translation languages** (English, Urdu, Roman Urdu, Pahari, Bengali, Sylheti, Gujarati, Punjabi, Marathi, Konkani, Turkish, French, Maghrebi, Amazigh, Albanian, Bosnian, Malay, Indonesian, Thai) with transparent scholar-verified fallbacks where regional dialects are not yet published.
  - Automatically upgrades from public v4 (`api.quran.com/api/v4`) to OAuth2 (`apis.quran.foundation`) when `QURAN_CLIENT_ID` and `QURAN_CLIENT_SECRET` are provided.
- **Spatial Prayer HUD:**
  - Lowered hover-rise mihrab verse arch with adjustable text sizes (`S / M / L / XL`) and surfaces (`Clear`, `Night Ink`, `Emerald`, `Obsidian`).
  - Male/Female posture & Rakat corner avatar covering **5 prayer types** (Taraweeh, Witr with Qunoot, Daily Fard, Eid, Janazah) across **5 madhhabs** (Hanafi, Shafi'i, Maliki, Hanbali, Ja'fari).
  - Live Arabic speech recognition (`ar-SA`) with spoken posture-cue detection (*Allahu Akbar*, *Sami'Allahu liman hamidah*, *As-salamu alaykum*), Silent/Solo modes, Solo Surah Playlist, and a 1-tap Demo mode.
- **Local & International Masjid Live Rooms:**
  - Leader Sync, scannable Entrance QR codes, and **Prayer-Audio-Only** sharing (strictly synced Quran recitation audio — no open voice chat).
  - Community reflections with Ameen, active server-side moderation blocking hate speech, harassment, calls for harm, and scam prompts, plus 1-tap reporting.
- **Registered Masjid Donations via PayGood API:**
  - Enforces country-level finance, charity, or religious body registration (e.g., Charity Commission UK, JAKIM, IRS 501(c)(3), CRA, ACNC) and blocks personal/P2P payment links.
  - Integrated with **PayGood's REST API** (Customers + Invoices + PCI-compliant Hosted Checkout) alongside public charity registry verification links.

## Architecture

- **Frontend:** React + Vite + Tailwind CSS + Framer Motion (`artifacts/taraweeh-hud`)
- **Backend:** Express 5 + PostgreSQL + Drizzle ORM + OpenAPI / Orval (`artifacts/api-server`, `lib/db`, `lib/api-spec`)

## Environment Variables (Optional)

- `DATABASE_URL` — PostgreSQL connection string (required)
- `QURAN_CLIENT_ID`, `QURAN_CLIENT_SECRET` — optional OAuth2 upgrade for Quran Foundation API
- `PAYGOOD_API_KEY`, `PAYGOOD_MERCHANT_ID`, `PAYGOOD_ENV` (`sandbox` | `production`) — optional credentials to activate live PayGood hosted checkout
