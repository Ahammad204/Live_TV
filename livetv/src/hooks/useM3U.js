import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { parseM3U } from '../utils/parseM3U';

const CORS_PROXIES = [
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
];

async function fetchWithProxyFallback(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (primaryErr) {
    for (const proxy of CORS_PROXIES) {
      try {
        const res = await fetch(proxy(url));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.text();
      } catch (proxyErr) {
        continue;
      }
    }
    throw primaryErr;
  }
}

export function useM3U(playlistUrl, options = {}) {
  const { enabled = true, dependencies = [] } = options;
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const load = useCallback(async (signal) => {
    if (!playlistUrl) {
      setChannels([]);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const text = await fetchWithProxyFallback(playlistUrl);
      if (signal?.aborted) return;
      const parsed = parseM3U(text);
      setChannels(parsed);
    } catch (err) {
      if (signal?.aborted) return;
      setError(err.message || 'Failed to load playlist');
      setChannels([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [playlistUrl]);

  useEffect(() => {
    if (!enabled) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    load(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistUrl, enabled, ...dependencies]);

  const refetch = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    return load(controller.signal);
  }, [load]);

  const groups = useMemo(() => {
    const set = new Set();
    channels.forEach((c) => c.group && set.add(c.group));
    return ['All', ...Array.from(set).sort()];
  }, [channels]);

  return { channels, loading, error, refetch, groups };
}

export default useM3U;
