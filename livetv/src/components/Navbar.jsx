import { useState, useRef, useEffect } from 'react';
import { useTVContext, PLAYLISTS } from '../context/TVContext';

function MenuIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

function CloseIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function HeartIcon({ className, filled = false }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function ChevronIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function PlaylistDropdown() {
  const { state, dispatch } = useTVContext();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const current = PLAYLISTS.find((p) => p.url === state.playlistUrl) || PLAYLISTS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#161616] hover:bg-[#1f1f1f] border border-white/5 hover:border-white/15 text-sm font-medium text-gray-200 transition"
      >
        <span className="hidden sm:inline text-gray-500">Playlist:</span>
        <span>{current.name}</span>
        <ChevronIcon className={`w-4 h-4 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg bg-[#1a1a1a] border border-white/10 shadow-2xl shadow-black/60 py-1 z-50">
          {PLAYLISTS.map((p) => {
            const active = p.url === state.playlistUrl;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  dispatch({ type: 'SET_PLAYLIST_URL', payload: p.url });
                  setOpen(false);
                }}
                className={[
                  'w-full flex items-center justify-between px-3 py-2 text-sm text-left transition',
                  active
                    ? 'bg-red-600/15 text-red-300'
                    : 'text-gray-300 hover:bg-white/5',
                ].join(' ')}
              >
                <span>{p.name}</span>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FavoritesButton() {
  const { state, dispatch } = useTVContext();
  const isFav = state.activeCategory === 'Favorites';
  const count = state.favorites.length;

  return (
    <button
      type="button"
      onClick={() =>
        dispatch({ type: 'SET_CATEGORY', payload: isFav ? 'All' : 'Favorites' })
      }
      aria-pressed={isFav}
      className={[
        'relative flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-sm font-medium transition',
        isFav
          ? 'bg-red-600 border-red-500 text-white'
          : 'bg-[#161616] border-white/5 hover:border-white/15 text-gray-300 hover:text-white',
      ].join(' ')}
    >
      <HeartIcon className="w-4 h-4" filled={isFav} />
      <span className="hidden sm:inline">Favorites</span>
      {count > 0 && (
        <span
          className={[
            'ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold',
            isFav ? 'bg-white/20 text-white' : 'bg-red-600 text-white',
          ].join(' ')}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function Navbar() {
  const { state, dispatch } = useTVContext();

  return (
    <header className="sticky top-0 z-40 h-16 shrink-0 bg-[#0a0a0a]/85 backdrop-blur-md border-b border-white/5">
      <div className="h-full px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
            aria-label="Toggle channel list"
            className="lg:hidden p-2 rounded-md hover:bg-white/5 text-gray-300"
          >
            {state.sidebarOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shrink-0 shadow-lg shadow-red-900/40">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                LiveTV
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <FavoritesButton />
          <PlaylistDropdown />
        </div>
      </div>
    </header>
  );
}
