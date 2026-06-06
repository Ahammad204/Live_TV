import { useParams, Link } from 'react-router-dom';
import ErrorBoundary from '../components/ErrorBoundary';
import VideoPlayer from '../components/VideoPlayer';
import { useTVContext } from '../context/TVContext';

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="text-gray-500 w-20 shrink-0">{label}</span>
      <span className="text-gray-200 break-words">{value}</span>
    </div>
  );
}

export default function WatchPage() {
  const { id } = useParams();
  const { state, toggleFavorite, isFavorite } = useTVContext();
  const channel = state.channels.find((c) => c.id === decodeURIComponent(id));

  if (!channel) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="text-2xl font-bold text-white">Channel not found</h1>
        <p className="text-gray-400">It may have been removed from the current playlist.</p>
        <Link to="/" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md text-sm font-medium">
          Back to channels
        </Link>
      </div>
    );
  }

  const fav = isFavorite(channel.id);

  return (
    <div className="h-full overflow-y-auto bg-[#0f0f0f]">
      <div className="max-w-5xl mx-auto p-4 lg:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="text-sm text-gray-400 hover:text-white inline-flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            All channels
          </Link>
          <button
            type="button"
            onClick={() => toggleFavorite(channel.id)}
            className={[
              'px-3 py-1.5 rounded-md border text-sm font-medium transition',
              fav
                ? 'bg-red-600 border-red-500 text-white'
                : 'bg-[#161616] border-white/10 text-gray-300 hover:text-white hover:border-white/25',
            ].join(' ')}
          >
            {fav ? '★ Favorited' : '☆ Add to favorites'}
          </button>
        </div>

        <ErrorBoundary>
          <VideoPlayer channel={channel} />
        </ErrorBoundary>

        <section className="bg-[#161616] border border-white/5 rounded-xl p-5 lg:p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 lg:w-20 lg:h-20 shrink-0 rounded-lg bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
              {channel.logo ? (
                <img
                  src={channel.logo}
                  alt={channel.name}
                  className="w-full h-full object-contain p-2"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-600 text-2xl font-bold">
                  {channel.name?.[0]?.toUpperCase() || 'TV'}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl lg:text-2xl font-bold text-white leading-tight">
                {channel.name}
              </h1>
              {channel.group && (
                <span className="inline-block mt-2 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded bg-red-600/15 text-red-300 border border-red-500/20">
                  {channel.group}
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoRow label="Country" value={channel.country} />
            <InfoRow label="Language" value={channel.language} />
            <InfoRow label="Category" value={channel.group} />
            <InfoRow label="Channel ID" value={channel.id} />
          </div>
        </section>
      </div>
    </div>
  );
}
