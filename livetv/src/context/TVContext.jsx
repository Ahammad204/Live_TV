import { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';

export const PLAYLISTS = [
  { id: 'bd',     name: 'Bangladesh',    url: 'https://iptv-org.github.io/iptv/countries/bd.m3u' },
  { id: 'in',     name: 'India',         url: 'https://iptv-org.github.io/iptv/countries/in.m3u' },
  { id: 'news',   name: 'News',          url: 'https://iptv-org.github.io/iptv/categories/news.m3u' },
  { id: 'sports', name: 'Sports',        url: 'https://iptv-org.github.io/iptv/categories/sports.m3u' },
  { id: 'all',    name: 'All Channels',  url: 'https://iptv-org.github.io/iptv/index.m3u' },
];

const STORAGE_KEY = 'livetv-favorites-v1';
const MAX_FAVORITES = 500;

const initialState = {
  channels: [],
  activeChannel: null,
  favorites: [],
  activeCategory: 'All',
  searchQuery: '',
  playlistUrl: PLAYLISTS[0].url,
  sidebarOpen: false,
};

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_CHANNELS':
      return { ...state, channels: action.payload };

    case 'SET_ACTIVE_CHANNEL':
      return { ...state, activeChannel: action.payload };

    case 'TOGGLE_FAVORITE': {
      const id = action.payload;
      const has = state.favorites.includes(id);
      const next = has
        ? state.favorites.filter((x) => x !== id)
        : [id, ...state.favorites].slice(0, MAX_FAVORITES);
      return { ...state, favorites: next };
    }

    case 'SET_CATEGORY':
      return { ...state, activeCategory: action.payload };

    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };

    case 'SET_PLAYLIST_URL':
      if (action.payload === state.playlistUrl) return state;
      return {
        ...state,
        playlistUrl: action.payload,
        channels: [],
        activeChannel: null,
        activeCategory: 'All',
        searchQuery: '',
      };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case 'CLOSE_SIDEBAR':
      return { ...state, sidebarOpen: false };

    default:
      return state;
  }
}

const TVContext = createContext(null);

export function TVProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => ({
    ...init,
    favorites: loadFavorites(),
  }));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.favorites));
    } catch {}
  }, [state.favorites]);

  const toggleFavorite = useCallback(
    (id) => dispatch({ type: 'TOGGLE_FAVORITE', payload: id }),
    []
  );

  const isFavorite = useCallback(
    (id) => state.favorites.includes(id),
    [state.favorites]
  );

  const value = useMemo(
    () => ({ state, dispatch, toggleFavorite, isFavorite }),
    [state, toggleFavorite, isFavorite]
  );

  return <TVContext.Provider value={value}>{children}</TVContext.Provider>;
}

export function useTVContext() {
  const ctx = useContext(TVContext);
  if (!ctx) {
    throw new Error('useTVContext must be used within a TVProvider');
  }
  return ctx;
}

export default TVContext;
