import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';

export function usePlayer(streamUrl) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const recoveryAttempts = useRef(0);
  const token = useRef(0);

  const reset = useCallback(() => {
    setIsError(false);
    setErrorMsg(null);
    setIsLoading(false);
    setIsPlaying(false);
    recoveryAttempts.current = 0;
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    reset();

    if (!streamUrl) {
      return undefined;
    }

    const myToken = ++token.current;
    setIsLoading(true);

    const onPlaying = () => {
      if (myToken !== token.current) return;
      setIsLoading(false);
      setIsPlaying(true);
    };
    const onWaiting = () => {
      if (myToken !== token.current) return;
      setIsLoading(true);
    };
    const onPause = () => {
      if (myToken !== token.current) return;
      setIsPlaying(false);
    };
    const onNativeError = () => {
      if (myToken !== token.current) return;
      setIsError(true);
      setIsLoading(false);
      setErrorMsg('Stream could not be loaded');
    };

    video.addEventListener('playing', onPlaying);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('pause', onPause);
    video.addEventListener('error', onNativeError);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        manifestLoadingMaxRetry: 4,
        manifestLoadingRetryDelay: 500,
        levelLoadingMaxRetry: 4,
        fragLoadingMaxRetry: 6,
        fragLoadingRetryDelay: 500,
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        hls.loadSource(streamUrl);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (myToken !== token.current) return;
        video.play().catch(() => {
          // Autoplay may be blocked; user gesture required
        });
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (myToken !== token.current) return;

        if (!data.fatal) {
          return;
        }

        const MAX_RECOVERY = 3;
        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            setErrorMsg('Network error — retrying…');
            hls.startLoad();
            break;

          case Hls.ErrorTypes.MEDIA_ERROR:
            recoveryAttempts.current += 1;
            if (recoveryAttempts.current > MAX_RECOVERY) {
              setIsError(true);
              setIsLoading(false);
              setErrorMsg('Media error — too many retry attempts');
              hls.destroy();
              return;
            }
            setErrorMsg('Media error — recovering…');
            hls.recoverMediaError();
            break;

          default:
            setIsError(true);
            setIsLoading(false);
            setErrorMsg(data.details || 'Fatal stream error');
            hls.destroy();
            break;
        }
      });

      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS (Safari, iOS)
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        if (myToken !== token.current) return;
        video.play().catch(() => {});
      }, { once: true });
    } else {
      setIsError(true);
      setErrorMsg('HLS is not supported in this browser');
    }

    return () => {
      token.current += 1;
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('error', onNativeError);

      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [streamUrl, reset]);

  const retry = useCallback(() => {
    const video = videoRef.current;
    if (!video || !streamUrl) return;
    // Force a re-mount by toggling a no-op state via ref reload
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    reset();
    setIsLoading(true);

    if (Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;
      hls.on(Hls.Events.MEDIA_ATTACHED, () => hls.loadSource(streamUrl));
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setIsError(true);
          setIsLoading(false);
          setErrorMsg(data.details || 'Stream error');
          hls.destroy();
        }
      });
      hls.attachMedia(video);
    } else {
      video.src = streamUrl;
      video.load();
      video.play().catch(() => {});
    }
  }, [streamUrl, reset]);

  return { videoRef, isLoading, isError, errorMsg, isPlaying, retry };
}

export default usePlayer;
