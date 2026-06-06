const EXTINF_REGEX = /^#EXTINF:-1\s+(.*?),(.*)$/;
const ATTR_REGEX = /([a-zA-Z-]+)="([^"]*)"/g;
const ID_REGEX = /tvg-id="([^"]*)"/;

function extractAttributes(line) {
  const attrs = {};
  let match;
  while ((match = ATTR_REGEX.exec(line)) !== null) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function makeId(name, url) {
  const base = (name || url || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return base || `ch-${Math.random().toString(36).slice(2, 9)}`;
}

export function parseM3U(text) {
  if (!text || typeof text !== 'string') return [];

  const lines = text.split(/\r?\n/);
  const channels = [];
  let pending = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('#EXTM3U')) continue;

    if (line.startsWith('#EXTINF')) {
      const match = line.match(EXTINF_REGEX);
      if (!match) {
        pending = null;
        continue;
      }
      const [, attrPart, namePart] = match;
      const attrs = extractAttributes(attrPart);
      const idMatch = attrPart.match(ID_REGEX);
      pending = {
        id: idMatch?.[1] || makeId(namePart),
        name: (namePart || '').trim() || 'Unnamed Channel',
        logo: attrs['tvg-logo']?.trim() || null,
        group: attrs['group-title']?.trim() || 'General',
        country: attrs['tvg-country']?.trim() || null,
        language: attrs['tvg-language']?.trim() || null,
        url: null,
      };
      continue;
    }

    if (line.startsWith('#')) continue;

    if (pending && /^https?:\/\//i.test(line)) {
      pending.url = line;
      channels.push(pending);
      pending = null;
    } else {
      pending = null;
    }
  }

  return channels;
}

export default parseM3U;
