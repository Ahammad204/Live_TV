const API_KEY = process.env.API_KEY || 'mykey123';
const TIMEOUT_MS = 10_000;

function corsHeaders(extra = {}) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Expose-Headers': 'Content-Type, Content-Length',
    ...extra,
  };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders({ 'Content-Type': 'application/json' }),
  });
}

export const config = {
  runtime: 'nodejs18.x',
};

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  const url = new URL(req.url);
  const key = url.searchParams.get('key');
  const target = url.searchParams.get('url');

  if (!key || key !== API_KEY) {
    return jsonResponse({ error: 'Unauthorized: invalid or missing API key' }, 401);
  }

  if (!target) {
    return jsonResponse({ error: 'Bad Request: url query parameter is required' }, 400);
  }

  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return jsonResponse({ error: 'Bad Request: url is not a valid URL' }, 400);
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return jsonResponse({ error: 'Bad Request: only http and https URLs are allowed' }, 400);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const upstream = await fetch(target, {
      method: 'GET',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'LiveTV-Proxy/1.0',
        Accept: '*/*',
      },
    });

    clearTimeout(timer);

    if (!upstream.ok && upstream.status !== 0) {
      return jsonResponse(
        { error: 'Upstream returned an error', status: upstream.status },
        502
      );
    }

    const headers = corsHeaders();
    const contentType = upstream.headers.get('content-type');
    if (contentType) headers['Content-Type'] = contentType;
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) headers['Content-Length'] = contentLength;

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      return jsonResponse({ error: 'Gateway Timeout: upstream took too long' }, 504);
    }
    console.error('Proxy fetch error:', err);
    return jsonResponse(
      { error: 'Bad Gateway: could not reach upstream', detail: err.message },
      502
    );
  }
}
