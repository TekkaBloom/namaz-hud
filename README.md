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

## Mobile install, camera, and offline reading

- Install the production app over HTTPS (or use localhost for development). On Chrome for Android use the browser install prompt/menu; on iPhone/iPad use Safari's **Add to Home Screen**.
- The AR camera is always opt-in. Camera permission is requested only after tapping **AR Camera**; video stays on the device as a visual overlay reference and is not recorded or shared. Microphone and recitation audio permissions/playback are separate.
- The camera view is an adjustable overlay, not world-anchored AR tracking. While live, use the sliders for camera brightness and HUD opacity.
- **Immersive** mode hides nonessential controls and can use browser fullscreen when allowed; active demo or listening stop controls remain available.
- **Keep screen awake** is opt-in and depends on browser wake-lock support. It pauses when the page is hidden and does not override every device power-saving mode.
- Opened surahs are cached for offline reading per translation when browser storage is available. Quran text can be reopened offline, but audio, rooms, speech matching, donations, and other live features still require internet. Storage may be unavailable in private browsing or evicted by the browser/device.

## Architecture

- **Frontend:** React + Vite + Tailwind CSS + Framer Motion (`artifacts/taraweeh-hud`)
- **Backend:** Express 5 + PostgreSQL + Drizzle ORM + OpenAPI / Orval (`artifacts/api-server`, `lib/db`, `lib/api-spec`)

## Environment Variables (Optional)

- `DATABASE_URL` — PostgreSQL connection string (required)
- `QURAN_CLIENT_ID`, `QURAN_CLIENT_SECRET` — optional OAuth2 upgrade for Quran Foundation API
- `PAYGOOD_API_KEY`, `PAYGOOD_MERCHANT_ID`, `PAYGOOD_ENV` (`sandbox` | `production`) — optional credentials to activate live PayGood hosted checkout
