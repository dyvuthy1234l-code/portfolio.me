# DY VUTHY — Interactive 3D Developer Portfolio

Modern Dark-Blue Space & Bio-Steel developer portfolio for **DY VUTHY** (Information Technology, Year 3, Department of Computer Science, Royal University of Phnom Penh).

## Highlights

- **Interactive 3D WebGL Solar System (`Three.js`)**: Real-time Earth & Moon, Mars, Jupiter, Saturn, and Neptune with smooth planetary transitions, hyper-space starfield warp, and an interactive bottom control dock (`Planet` switcher, `Warp`, `Assemble`, `SFX`, `Cosmic FX`).
- **360° Sci-Fi Mechanical Assembly & Web Audio SFX**: Choreographed zero-gravity vortex assembly with magnetic shock-locking, JARVIS targeting reticles, welding spark bursts, and a procedural Web Audio API sound engine (`sciFiSoundEngine.js`).
- **3D Bio-Steel Heart & Dual Vascular Network (`#about`)**: Interactive `Three.js` cyber-organic heart (`72 BPM`, `95–108 BPM` overdrive on hover/drag) driving live crimson bio-arteries behind the interactive IDE inspector (`profile.js`, `stack.json`, `goals.ts`) and electric cyan cyber-optic conduits bridging the Portrait, Bio, Quick Facts, and Engineering Pillars, synced to synthesized cardiac `LUB-DUB` audio.
- **Featured Projects Showcase**: Interactive showcase with HD screenshot previews and modal deep-dives across full-stack web, Vue.js/React, Java Swing desktop, and Roblox Lua projects.
- **Bilingual UI & Productivity Tools**: Instant `EN | KH` language switch, `Ctrl+K` / `⌘K` Command Palette, printable Resume modal, and serverless Telegram Bot contact auto-delivery (`/api/telegram`).

## Tech Stack

- **Core:** React 19, Vite 8, Bootstrap 5, React Icons
- **3D & Motion:** Three.js (`three`), GSAP + ScrollTrigger (`gsap`), Web Audio API
- **Serverless API:** Vercel Functions (`/api/telegram.js`)

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Lint

```bash
npm run lint
npm run build
npm run preview
```

## Environment Variables (Optional — Telegram Contact Auto-Delivery)

Copy `.env.example` to `.env.local` (never commit `.env.local`!) to enable direct Telegram message delivery via `/api/telegram`:

```env
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

When unset, the Contact form still validates inputs and provides a one-click **Copy Formatted Message** fallback.

## Deployment (GitHub + Vercel)

1. Push this repository to GitHub (`dyvuthy1234l-code/portfolio.me`).
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (`npm run build`, output directory `dist`).
4. Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` under **Project Settings → Environment Variables** if you want live Telegram notifications.
