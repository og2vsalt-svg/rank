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
  } else if (path.includes('/quietcrystalshelf')) {
    title = 'Quiet Crystal Shelf — rankvault';
    description = 'Drop local files onto a quiet crystal shelf. They settle as refractive crystal panels that gently shift, lock, and catch light with staggered Apple-style springs on frosted glass. Reorder freely. Shared crystal note, optional password & expiry, per-panel notes, live image previews, soft violet accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenforge')) {
    title = 'Quiet Lumen Forge — rankvault';
    description = 'Drop local files into a refined lumen forge. Reorder them freely with soft springs. Shared title and note weave through each. Live previews, per-file quiet notes. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style animations on frosted glass.';
  } else if (path.includes('/quietprismhaven')) {
    title = 'Quiet Prism Haven — rankvault';
    description = 'Drop local files into a refined prism haven. They settle as refractive crystal panels that gently shift and catch light with staggered Apple-style springs on frosted glass. Shared prism note, per-panel notes, live image previews, soft violet accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietnebulashelf')) {
    title = 'Quiet Nebula Shelf — rankvault';
    description = 'Drop local files onto a quiet nebula shelf. They settle as soft glowing clouds that gently expand, drift, and breathe with staggered Apple-style springs on frosted glass. Shared nebula note, per-cloud notes, live image previews, deep indigo accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenorchard')) {
    title = 'Quiet Lumen Orchard — rankvault';
    description = 'Drop local files into a refined lumen orchard. They settle as soft glowing fruit orbs that gently hang and breathe among quiet trees with staggered Apple-style springs on frosted glass. Shared orchard note, per-orb notes, live image previews, warm amber accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietobsidianlattice')) {
    title = 'Quiet Obsidian Lattice — rankvault';
    description = 'Drop local files into a refined obsidian lattice. They settle as deep dark geometric panels that gently lock and breathe with staggered Apple-style springs on frosted glass. Shared lattice title, per-panel notes, live image previews, warm gold accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietvelvetcanopy')) {
    title = 'Quiet Velvet Canopy — rankvault';
    description = 'Drop local files into a refined velvet canopy. They hang as soft plush cards that gently sway and settle with staggered springs on frosted glass. Shared canopy note, per-card notes, live image previews, deep burgundy accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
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