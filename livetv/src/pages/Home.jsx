import { useEffect, useMemo } from 'react';
import { useM3U } from '../hooks/useM3U';
import { useTVContext } from '../context/TVContext';
import ChannelList from '../components/ChannelList';
import VideoPlayer from '../components/VideoPlayer';

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="text-gray-500 w-20 shrink-0">{label}</span>
      <span className="text-gray-200 break-words">{value}</span>
    </div>
  );
}

function buildGroups(channels, favoritesCount) {
  const set = new Set();
  channels.forEach((c) => c.group && set.add(c.group));
  const base = ['All', ...Array.from(set).sort()];
  return favoritesCount > 0 ? ['Favorites', ...base] : base;
}

function filterChannels(channels, category, searchQuery, favorites) {
  const q = searchQuery.trim().toLowerCase();
  return channels.filter((ch) => {
    if (category === 'Favorites') {
      if (!favorites.includes(ch.id)) return false;
    } else if (category !== 'All' && ch.group !== category) {
      return false;
    }
    if (q && !ch.name.toLowerCase().includes(q)) return false;
    return true;
  });
}

export default function Home() {
  const { state, dispatch, isFavorite } = useTVContext();
  const { channels, loading, error, refetch } = useM3U(state.playlistUrl);

  useEffect(() => {
    if (channels !== state.channels) {
      dispatch({ type: 'SET_CHANNELS', payload: channels });
    }
  }, [channels, state.channels, dispatch]);

  useEffect(() => {
    if (!state.activeChannel && state.channels.length > 0) {
      const first = state.channels.find((c) => c && c.url) || state.channels[0];
      if (first) dispatch({ type: 'SET_ACTIVE_CHANNEL', payload: first });
    }
  }, [state.channels, state.activeChannel, dispatch]);

  const groups = useMemo(
    () => buildGroups(state.channels, state.favorites.length),
    [state.channels, state.favorites.length]
  );

  const filteredCount = useMemo(
    () => filterChannels(state.channels, state.activeCategory, state.searchQuery, state.favorites).length,
    [state.channels, state.activeCategory, state.searchQuery, state.favorites]
  );

  const hasActiveFilters = state.searchQuery || state.activeCategory !== 'All';

  return (
    <div className="h-full flex bg-[#0f0f0f] text-gray-100">
      {state.sidebarOpen && (
        <div
          onClick={() => dispatch({ type: 'CLOSE_SIDEBAR' })}
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-30"
        />
      )}

      <aside
        className={[
          'fixed lg:static inset-y-0 left-0 z-30 w-80 shrink-0 border-r border-white/5',
          'transform transition-transform duration-300 ease-out',
          'pt-16 lg:pt-0',
          state.sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <ChannelList
          channels={state.channels}
          categories={groups}
          activeCategory={state.activeCategory}
          onCategoryChange={(c) => dispatch({ type: 'SET_CATEGORY', payload: c })}
          searchQuery={state.searchQuery}
          onSearchChange={(q) => dispatch({ type: 'SET_SEARCH', payload: q })}
          activeChannel={state.activeChannel}
          onSelect={(ch) => {
            dispatch({ type: 'SET_ACTIVE_CHANNEL', payload: ch });
            dispatch({ type: 'CLOSE_SIDEBAR' });
          }}
          isLoading={loading}
          isFavorite={isFavorite}
          filteredCount={filteredCount}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            dispatch({ type: 'SET_SEARCH', payload: '' });
            dispatch({ type: 'SET_CATEGORY', payload: 'All' });
          }}
        />
      </aside>

      <main className="flex-1 min-w-0 flex flex-col bg-[#0f0f0f] overflow-y-auto">
        <div className="p-4 lg:p-6 pb-4">
          <VideoPlayer channel={state.activeChannel} />
        </div>

        <div className="px-4 lg:px-6 pb-8">
          {error && (
            <div className="mb-4 p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-200 text-sm flex items-center justify-between gap-3">
              <span>Failed to load playlist: {error}</span>
              <button onClick={refetch} className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-medium">
                Retry
              </button>
            </div>
          )}

          {state.activeChannel ? (
            <section className="bg-[#161616] border border-white/5 rounded-xl p-5 lg:p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 lg:w-20 lg:h-20 shrink-0 rounded-lg bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
                  {state.activeChannel.logo ? (
                    <img
                      src={state.activeChannel.logo}
                      alt={state.activeChannel.name}
                      className="w-full h-full object-contain p-2"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600 text-2xl font-bold">
                      {state.activeChannel.name?.[0]?.toUpperCase() || 'TV'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl lg:text-2xl font-bold text-white leading-tight">
                    {state.activeChannel.name}
                  </h1>
                  {state.activeChannel.group && (
                    <span className="inline-block mt-2 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded bg-red-600/15 text-red-300 border border-red-500/20">
                      {state.activeChannel.group}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoRow label="Country" value={state.activeChannel.country} />
                <InfoRow label="Language" value={state.activeChannel.language} />
                <InfoRow label="Category" value={state.activeChannel.group} />
                <InfoRow label="Channel ID" value={state.activeChannel.id} />
              </div>
            </section>
          ) : (
            <div className="bg-[#161616] border border-white/5 rounded-xl p-8 text-center text-gray-400">
              {loading ? 'Loading channels…' : 'Select a channel from the list to start watching.'}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
