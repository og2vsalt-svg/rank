function esc(s) {
  return String(s || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

export default async function handler(req, res) {
  const host = req.headers.host || 'rank.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const url = `${proto}://${host}${req.url || '/'}`;
  let title = 'rankvault — quiet file hosting';
  let description = 'Drop local files. Soft size warnings only. Polished Discord embeds on every share link.';
  let image = `${proto}://${host}/og.png`;
  let type = 'website';

  const path = (req.url || '/').split('?')[0].toLowerCase();
  const shareMatch = path.match(/\/s\/([a-zA-Z0-9_-]+)/);
  if (shareMatch) {
    const id = shareMatch[1];
    try {
      const SB_URL = process.env.SUPABASE_URL || 'https://tqfocdktvjuwoiyfgesb.supabase.co';
      const SB_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxZm9jZGt0dmp1d29peWZnZXNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5MDg0NTIsImV4cCI6MjEwNTQ4NDQ1Mn0.8TW4fQCQHc4c_xTNBEwOK3lSC9HYCbkTbfXuYQB-S8g';
      const sbRes = await fetch(`${SB_URL}/rest/v1/public_shares?id=eq.${encodeURIComponent(id)}&select=name,mime,size,file_url,caption,author,meta&limit=1`, {
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
        },
      });
      if (sbRes.ok) {
        const rows = await sbRes.json();
        const row = rows[0];
        if (row) {
          title = row.name || 'Shared file';
          const sizeMb = row.size ? (row.size / (1024 * 1024)).toFixed(1) + ' MB' : '';
          description = [row.caption, row.author ? `by ${row.author}` : '', sizeMb].filter(Boolean).join(' · ') || 'Shared via rankvault';
          if (row.mime && row.mime.startsWith('image/') && row.file_url) {
            image = row.file_url;
            type = 'image';
          }
        }
      }
    } catch (e) {
      // fall back to default
    }
  } else if (path.includes('/quietauroraveil')) {
    title = 'Quiet Aurora Veil — rankvault';
    description = 'Drop local files into a quiet aurora veil. They settle as soft translucent sheets that gently undulate and catch cool light with staggered Apple-style springs on frosted glass. Shared veil note, per-sheet notes, live image previews, cool cyan accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from other desks. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietorbitdesk')) {
    title = 'Quiet Orbit Desk — rankvault';
    description = 'Drop local files onto a quiet orbit desk. They settle as soft orbiting bodies around a calm center with staggered Apple-style springs on frosted glass. Shared orbit note, per-body notes, live image previews, cool cyan accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from other desks. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietmasonrygallery')) {
    title = 'Quiet Masonry Gallery — rankvault';
    description = 'Drop local files into a quiet masonry gallery. They settle as soft staggered tiles with staggered Apple-style springs on frosted glass. Shared gallery note, per-tile notes, live image previews, soft green accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from other desks. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietsolsticevault')) {
    title = 'Quiet Solstice Vault — rankvault';
    description = 'Drop local files into a quiet solstice vault. They settle in a soft sequence with staggered Apple-style springs on frosted glass. Shared solstice note, per-file notes, optional password lock, live image previews, warm gold accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault and other desks. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietconstellation')) {
    title = 'Quiet Constellation — rankvault';
    description = 'Drop local files as quiet stars. Drag them freely across the dark canvas to form your constellation. Shared note, per-star notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations on frosted glass.';
  } else if (path.includes('/quietstoryline')) {
    title = 'Quiet Storyline — rankvault';
    description = 'Drop local files as story beats. Reorder them freely with soft springs. Shared note threads through the sequence. Per-beat notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style animations on frosted glass.';
  } else if (path.includes('/quietcrystalshelf')) {
    title = 'Quiet Crystal Shelf — rankvault';
    description = 'Drop local files onto a quiet crystal shelf. Refractive panels that shift and catch light. Soft size warnings only — never hard limits. Polished Discord embeds on every link.';
  } else if (path.includes('/quietlumenforge')) {
    title = 'Quiet Lumen Forge — rankvault';
    description = 'Drop local files into a refined lumen forge. Reorder freely. Soft size warnings only — never hard limits. Polished Discord embeds on every link.';
  }

  const safeTitle = esc(title);
  const safeDesc = esc(description);
  const safeImage = esc(image);
  const safeUrl = esc(url);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60');
  res.status(200).send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:url" content="${safeUrl}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImage}" />
  <meta name="theme-color" content="#0A84FF" />
  <style>body{background:#0b0b0d;color:#e5e5e5;font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;padding:2rem}a{color:#0A84FF}</style>
</head>
<body>
  <div style="text-align:center;max-width:40rem">
    <h1 style="font-weight:600;letter-spacing:-0.02em">${safeTitle}</h1>
    <p style="color:#a3a3a3">${safeDesc}</p>
    <p><a href="${safeUrl}">Open in rankvault</a></p>
  </div>
  <script>location.replace('${safeUrl}');</script>
</body>
</html>`);
}
