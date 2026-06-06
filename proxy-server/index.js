const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const API_KEY = process.env.API_KEY || 'mykey123';
const TIMEOUT_MS = 10_000;

app.use(cors({ origin: '*' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/proxy', async (req, res) => {
  const { url, key } = req.query;

  if (!key || key !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing API key' });
  }

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Bad Request: url query parameter is required' });
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ error: 'Bad Request: url is not a valid URL' });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return res.status(400).json({ error: 'Bad Request: only http and https URLs are allowed' });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const upstream = await axios({
      method: 'GET',
      url,
      responseType: 'stream',
      signal: controller.signal,
      timeout: TIMEOUT_MS,
      maxRedirects: 5,
      validateStatus: () => true,
      headers: {
        'User-Agent': 'LiveTV-Proxy/1.0',
        Accept: '*/*',
      },
    });

    clearTimeout(timer);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length,Content-Type');

    const contentType = upstream.headers['content-type'];
    if (contentType) res.setHeader('Content-Type', contentType);

    const contentLength = upstream.headers['content-length'];
    if (contentLength) res.setHeader('Content-Length', contentLength);

    res.status(upstream.status);

    let bytes = 0;
    upstream.data.on('data', (chunk) => { bytes += chunk.length; });
    upstream.data.on('error', (err) => {
      console.error('Upstream stream error:', err.message);
      if (!res.headersSent) res.status(502).end();
      else res.destroy(err);
    });
    req.on('close', () => {
      upstream.data.destroy();
    });

    upstream.data.pipe(res);
  } catch (err) {
    clearTimeout(timer);
    const code = err.code || err.name;
    if (code === 'ECONNABORTED' || code === 'AbortError') {
      return res.status(504).json({ error: 'Gateway Timeout: upstream took too long' });
    }
    if (err.response) {
      return res.status(502).json({
        error: 'Bad Gateway: upstream returned an error',
        status: err.response.status,
      });
    }
    console.error('Proxy fetch error:', err.message);
    return res.status(502).json({ error: 'Bad Gateway: could not reach upstream', detail: err.message });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Not Found' }));

app.listen(PORT, () => {
  console.log(`[proxy] listening on http://localhost:${PORT}`);
  console.log(`[proxy] API key: ${API_KEY ? 'set' : 'using default (insecure!)'}`);
});
