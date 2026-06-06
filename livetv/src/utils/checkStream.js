const cache = new Map();
const inflight = new Map();

const HEAD_TIMEOUT_DEFAULT = 5000;

async function checkStream(url, timeoutMs = HEAD_TIMEOUT_DEFAULT) {
  if (!url || typeof url !== 'string') {
    return { alive: false, latency: 0, error: 'invalid-url' };
  }

  if (cache.has(url)) return cache.get(url);
  if (inflight.has(url)) return inflight.get(url);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();

  const promise = (async () => {
    try {
      const res = await fetch(url, {
        method: 'HEAD',
        mode: 'cors',
        signal: controller.signal,
        cache: 'no-store',
        redirect: 'follow',
      });
      const latency = Math.round(performance.now() - started);
      const alive = res.ok;
      return { alive, latency, status: res.status };
    } catch (err) {
      const latency = Math.round(performance.now() - started);
      const isAbort = err.name === 'AbortError' || err.code === 20;
      return {
        alive: false,
        latency,
        error: isAbort ? 'timeout' : (err.message || 'fetch-failed'),
      };
    } finally {
      clearTimeout(timer);
      inflight.delete(url);
    }
  })();

  inflight.set(url, promise);
  const result = await promise;
  cache.set(url, result);
  return result;
}

export function clearStreamCache() {
  cache.clear();
  inflight.clear();
}

export default checkStream;
