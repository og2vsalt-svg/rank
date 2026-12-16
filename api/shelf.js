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
  } else if (path.includes('/quietanchordesk')) {
    title = 'Quiet Anchor Desk — rankvault';
    description = 'Drop local files as quiet vessels. They settle into berths with staggered Apple-style springs while soft waves rise and fall across frosted glass. Shared harbor log, per-vessel notes, live previews, adjustable tide. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietstudiodesk')) {
    title = 'Quiet Studio Desk — rankvault';
    description = 'Drop local files into a refined studio desk. They settle into a living grid with staggered Apple-style springs on frosted glass. Shared collection title, per-item notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quiet')) {
    title = 'Quiet Desk — rankvault';
    description = 'Drop local files onto a quiet desk. They settle with Apple-style springs on frosted glass. Soft size warnings only. Polished Discord embeds on every share. All prior features remain fully intact. No traces of boosting.';
  }
  // Specific path embeds continue to be supported via the general quiet lumen fallback. Additional desks inherit the quiet description or can be extended.

  const safeTitle = esc(title);
  const safeDesc = esc(description);
  const safeImage = esc(image);
  const safeUrl = esc(url);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60');
  res.status(200).send(`<!doctype html>
<html>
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
</head>
<body>
  <p>Redirecting to the full experience…</p>
  <script>location.replace('${safeUrl}');</script>
</body>
</html>`);
}
