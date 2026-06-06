# StreamZone — Free Live TV

A modern, dark-themed live TV streaming app built with **React 18 + Vite + Tailwind CSS + hls.js**. Stream thousands of free live channels from [iptv-org](https://iptv-org.github.io/iptv/) with zero sign-up.

![StreamZone banner](https://placehold.co/1200x630/0f0f0f/ef4444?text=StreamZone+%E2%80%94+Free+Live+TV)

## Features

- 🌍 **Multi-country playlists** — Bangladesh, India, News, Sports, All Channels
- ❤️ **Favorites** with localStorage persistence
- 🔍 **Real-time search** + category filter
- 📺 **HLS player** via hls.js with native Safari fallback
- 🚦 **Stream health checks** (lazy, IntersectionObserver-driven)
- 🎨 **Premium dark UI** with red accent
- 📱 **Mobile responsive** with slide-in sidebar
- ⚡ **Virtualized grid** for large playlists (200+ channels)
- 🔒 **CORS proxy** via Vercel serverless functions
- 💾 **Offline-friendly** — favorites persist between sessions

## Tech Stack

| Layer | Technology |
|---|---|
| Build | Vite 5 |
| Framework | React 18 |
| Styling | Tailwind CSS v3 |
| Routing | React Router v6 |
| Streaming | hls.js v1 |
| State | React Context + useReducer |
| Virtualization | react-window |
| Hosting | Vercel (free tier) |

## Project Structure

```
livetv/
├── api/                    # Vercel serverless proxy (deploy as separate project)
│   ├── proxy.js            # CORS proxy with API key auth
│   └── health.js           # Health check endpoint
├── livetv/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CategoryFilter.jsx
│   │   │   ├── ChannelCard.jsx        # React.memo'd
│   │   │   ├── ChannelList.jsx        # Auto-virtualizes >200 items
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── VideoPlayer.jsx
│   │   │   └── VirtualChannelGrid.jsx
│   │   ├── context/
│   │   │   └── TVContext.jsx          # useReducer + localStorage
│   │   ├── hooks/
│   │   │   ├── useM3U.js              # Playlist fetcher + parser
│   │   │   └── usePlayer.js           # hls.js lifecycle
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   └── WatchPage.jsx          # lazy-loaded
│   │   ├── utils/
│   │   │   ├── checkStream.js
│   │   │   └── parseM3U.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vercel.json          # SPA rewrite + security headers
│   └── package.json
├── proxy-server/            # (optional) standalone Node/Express proxy
├── DEPLOYMENT.md            # Step-by-step deploy guide
└── README.md
```

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- npm or pnpm

### 1. Install dependencies
```bash
cd livetv
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env if you have a proxy deployed. Leave blank to use direct CORS.
```

### 3. Start dev server
```bash
npm run dev
# Open http://localhost:5173
```

### 4. Build for production
```bash
npm run build
npm run preview
```

## Environment Variables

Create `livetv/.env`:

```bash
# Optional: URL of your deployed proxy (without trailing slash)
VITE_PROXY_URL=https://your-proxy.vercel.app/proxy
VITE_PROXY_KEY=your-secret-key
```

If `VITE_PROXY_URL` is set, all stream URLs are routed through the proxy to bypass CORS restrictions. Otherwise the app falls back to public CORS proxies (`corsproxy.io`, `allorigins.win`).

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step guide.

Quick summary:
1. **Proxy** → Deploy `api/` folder as a Vercel project (Node runtime, set `API_KEY` env var)
2. **Frontend** → Deploy `livetv/` folder as a Vercel project (Vite preset, set `VITE_PROXY_URL` + `VITE_PROXY_KEY`)

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint (if configured) |

## Architecture Notes

### State Management
Global state lives in `TVContext` using `useReducer` for predictable updates. Favorites are persisted to `localStorage` and loaded lazily on init to avoid render-blocking I/O.

### Streaming
- `usePlayer` hook manages hls.js lifecycle with proper cleanup (destroy on unmount/URL change)
- Falls back to native HLS for Safari/iOS (`canPlayType('application/vnd.apple.mpegurl')`)
- Handles fatal errors with a 3-attempt recovery ladder before giving up
- Aborts in-flight requests on URL change to prevent race conditions

### Performance
- `ChannelCard` is wrapped in `React.memo` with custom equality check
- `ChannelList` automatically switches to `VirtualChannelGrid` (react-window) when filtered count > 200
- `WatchPage` is lazy-loaded via `React.lazy` + `Suspense`
- Stream health checks are gated by `IntersectionObserver` — only visible cards get checked
- Logos use `loading="lazy"` and graceful fallback to a TV icon

### Error Handling
- `ErrorBoundary` wraps `VideoPlayer` in both `Home` and `WatchPage`
- HLS errors trigger retries with exponential strategy
- Network errors show a user-friendly retry UI
- Invalid channel URLs (from malformed M3U) are filtered out

## Contributing

PRs welcome. For major changes, please open an issue first.

## Legal

StreamZone is a viewer for publicly-listed IPTV streams sourced from [iptv-org](https://github.com/iptv-org/iptv). We do not host any content. Channel availability and broadcast rights are the responsibility of each broadcaster.

## License

MIT
