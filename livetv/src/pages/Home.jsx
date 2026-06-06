import { useState, useMemo, useEffect } from 'react';
import { useM3U } from '../hooks/useM3U';
import ChannelList from '../components/ChannelList';
import VideoPlayer from '../components/VideoPlayer';

const PLAYLIST_URL = 'https://iptv-org.github.io/iptv/countries/bd.m3u';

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

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="text-gray-500 w-20 shrink-0">{label}</span>
      <span className="text-gray-200 break-words">{value}</span>
    </div>
  );
}

export default function Home() {
  const { channels, loading, error, refetch, groups } = useM3U(PLAYLIST_URL);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeChannel, setActiveChannel] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!activeChannel && channels.length > 0) {
      setActiveChannel(channels[0]);
    }
  }, [channels, activeChannel]);

  const sidebarProps = {
    channels,
    categories: groups,
    activeCategory,
    onCategoryChange: setActiveCategory,
    activeChannel,
    onSelect: (ch) => {
      setActiveChannel(ch);
      setSidebarOpen(false);
    },
    isLoading: loading,
  };

  return (
    <div className="h-screen w-screen flex bg-[#0f0f0f] text-gray-100 overflow-hidden">
      <button
        type="button"
        onClick={() => setSidebarOpen((v) => !v)}
        aria-label="Toggle channel list"
        className="lg:hidden fixed top-3 left-3 z-40 p-2 rounded-md bg-black/70 backdrop-blur text-white border border-white/10"
      >
        {sidebarOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
      </button>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-30"
        />
      )}

      <aside
        className={[
          'fixed lg:static inset-y-0 left-0 z-30 w-80 shrink-0 border-r border-white/5',
          'transform transition-transform duration-300 ease-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <ChannelList {...sidebarProps} />
      </aside>

      <main className="flex-1 min-w-0 flex flex-col bg-[#0f0f0f] overflow-y-auto">
        <div className="p-4 lg:p-6 pb-4">
          <VideoPlayer channel={activeChannel} />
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

          {activeChannel ? (
            <section className="bg-[#161616] border border-white/5 rounded-xl p-5 lg:p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 lg:w-20 lg:h-20 shrink-0 rounded-lg bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
                  {activeChannel.logo ? (
                    <img
                      src={activeChannel.logo}
                      alt={activeChannel.name}
                      className="w-full h-full object-contain p-2"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600 text-2xl font-bold">
                      {activeChannel.name?.[0]?.toUpperCase() || 'TV'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl lg:text-2xl font-bold text-white leading-tight">
                    {activeChannel.name}
                  </h1>
                  {activeChannel.group && (
                    <span className="inline-block mt-2 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded bg-red-600/15 text-red-300 border border-red-500/20">
                      {activeChannel.group}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoRow label="Country" value={activeChannel.country} />
                <InfoRow label="Language" value={activeChannel.language} />
                <InfoRow label="Category" value={activeChannel.group} />
                <InfoRow label="Channel ID" value={activeChannel.id} />
              </div>
            </section>
          ) : (
            <div className="bg-[#161616] border border-white/5 rounded-xl p-8 text-center text-gray-400">
              Select a channel from the list to start watching.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
