import { useState, useEffect, useRef } from 'react';
import { checkStream } from '../utils/checkStream';

function TvIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="13" rx="2" />
      <path d="M8 22h8M12 19v3" />
    </svg>
  );
}

const STATUS = {
  unchecked: { color: 'bg-gray-500', label: 'Unchecked' },
  checking:  { color: 'bg-blue-500 animate-pulse', label: 'Checking…' },
  alive:     { color: 'bg-emerald-500', label: 'Online' },
  dead:      { color: 'bg-red-500', label: 'Offline' },
};

export default function ChannelCard({ channel, isActive = false, onClick }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const [status, setStatus] = useState('unchecked');
  const rootRef = useRef(null);
  const showLogo = channel.logo && !logoFailed;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      checkStream(channel.url).then((r) => setStatus(r.alive ? 'alive' : 'dead'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStatus('checking');
            checkStream(channel.url)
              .then((r) => setStatus(r.alive ? 'alive' : 'dead'))
              .catch(() => setStatus('dead'));
            observer.disconnect();
            break;
          }
        }
      },
      { root: null, rootMargin: '200px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [channel.url]);

  const handleClick = () => onClick?.(channel);

  const dot = STATUS[status] || STATUS.unchecked;

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={handleClick}
      aria-pressed={isActive}
      className={[
        'group relative flex flex-col items-center gap-2 p-3 rounded-xl text-left',
        'bg-[#161616] border transition-all duration-200 ease-out',
        'hover:bg-[#1f1f1f] hover:-translate-y-0.5',
        isActive
          ? 'border-red-500 ring-2 ring-red-500/30 scale-[1.02] bg-[#1a0a0a]'
          : 'border-white/5 hover:border-white/15',
      ].join(' ')}
    >
      <div className="relative w-full aspect-square rounded-lg bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
        {showLogo ? (
          <img
            src={channel.logo}
            alt={channel.name}
            loading="lazy"
            onError={() => setLogoFailed(true)}
            className="w-full h-full object-contain p-2"
          />
        ) : (
          <TvIcon className="w-1/2 h-1/2 text-gray-600" />
        )}

        {isActive && (
          <span className="absolute top-1.5 right-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold uppercase tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Live
          </span>
        )}

        <span
          title={dot.label}
          aria-label={dot.label}
          className={[
            'absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#0a0a0a]',
            dot.color,
          ].join(' ')}
        />
      </div>

      <div className="w-full min-w-0">
        <h3 className="text-sm font-medium text-gray-100 truncate leading-tight">
          {channel.name}
        </h3>
        {channel.group && (
          <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide rounded bg-white/5 text-gray-400 truncate max-w-full">
            {channel.group}
          </span>
        )}
      </div>
    </button>
  );
}
