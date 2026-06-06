import { useEffect, useState, useCallback, useRef } from 'react';
import { usePlayer } from '../hooks/usePlayer';

function FullscreenIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V3h4M21 7V3h-4M3 17v4h4M21 17v4h-4" />
    </svg>
  );
}

function ExitFullscreenIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3v4H3M15 3v4h6M9 21v-4H3M15 21v-4h6" />
    </svg>
  );
}

function Spinner() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="w-12 h-12 border-4 border-white/20 border-t-accent rounded-full animate-spin" />
    </div>
  );
}

function PlaceholderScreen({ message = 'Select a channel to start watching' }) {
  return (
    <div className="aspect-video w-full bg-bg-800 rounded-lg flex flex-col items-center justify-center gap-3 border border-bg-700">
      <div className="w-16 h-16 rounded-full bg-bg-700 flex items-center justify-center">
        <svg className="w-8 h-8 text-gray-500" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
      <p className="text-gray-400 text-sm sm:text-base">{message}</p>
    </div>
  );
}

export default function VideoPlayer({ channel }) {
  const streamUrl = channel?.url || null;
  const { videoRef, isLoading, isError, errorMsg, retry } = usePlayer(streamUrl);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);
  const hideTimer = useRef(null);

  const showOverlayTemporarily = useCallback(() => {
    setOverlayVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setOverlayVisible(false), 3000);
  }, []);

  useEffect(() => {
    showOverlayTemporarily();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [channel?.id, showOverlayTemporarily]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen();
        showOverlayTemporarily();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }
  }, [showOverlayTemporarily]);

  const handleMouseMove = useCallback(() => {
    if (!isPlaying) return;
    showOverlayTemporarily();
  }, [isPlaying, showOverlayTemporarily]);

  if (!streamUrl) {
    return <PlaceholderScreen />;
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-full aspect-video bg-black rounded-lg overflow-hidden group select-none"
    >
      <video
        ref={videoRef}
        className="w-full h-full object-contain bg-black"
        playsInline
        controls={false}
        autoPlay
        muted
      />

      {isLoading && !isError && <Spinner />}

      {isError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 text-center px-4">
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <p className="text-white font-medium">Stream failed to load</p>
          {errorMsg && <p className="text-gray-400 text-sm max-w-md">{errorMsg}</p>}
          <button onClick={retry} className="btn-primary mt-2">
            Retry
          </button>
        </div>
      )}

      <div
        className={`absolute top-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-300 pointer-events-none ${
          overlayVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center gap-3">
          {channel.logo ? (
            <img
              src={channel.logo}
              alt={channel.name}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded bg-bg-700 object-contain"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          ) : (
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded bg-bg-700 flex items-center justify-center text-gray-400 text-xs font-bold">
              {channel.name?.[0]?.toUpperCase() || 'TV'}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="text-white font-semibold text-sm sm:text-base truncate">{channel.name}</h2>
            {channel.group && (
              <p className="text-gray-300 text-xs truncate">{channel.group}</p>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={toggleFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        className={`absolute bottom-3 right-3 p-2 rounded-md bg-black/60 hover:bg-black/80 text-white transition-opacity duration-300 ${
          overlayVisible ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        {isFullscreen ? (
          <ExitFullscreenIcon className="w-5 h-5" />
        ) : (
          <FullscreenIcon className="w-5 h-5" />
        )}
      </button>
    </div>
  );
}
