export default async function handler(req, res) {
  const host = req.headers.host || 'rank.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const url = `${proto}://${host}${req.url || '/'}`;
  let title = 'rankvault — private file hosting';
  let description = 'Drop local files. Soft size warnings only. Polished Discord embeds on every share link.';
  let image = `${proto}://${host}/og.png`;
  let type = 'website';

  const path = req.url || '/';
  const shareMatch = path.match(/\/s\/([a-zA-Z0-9_-]+)/);
  if (shareMatch) {
    const id = shareMatch[1];
    try {
      const SB_URL = 'https://tqfocdktvjuwoiyfgesb.supabase.co';
      const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxZm9jZGt0dmp1d29peWZnZXNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5MDg0NTIsImV4cCI6MjEwNTQ4NDQ1Mn0.8TW4fQCQHc4c_xTNBEwOK3lSC9HYCbkTbfXuYQB-S8g';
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
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60');
  res.status(200).send(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title.replace(/</g, '&lt;')}</title>
  <meta name="description" content="${description.replace(/"/g, '&quot;')}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${title.replace(/"/g, '&quot;')}" />
  <meta property="og:description" content="${description.replace(/"/g, '&quot;')}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title.replace(/"/g, '&quot;')}" />
  <meta name="twitter:description" content="${description.replace(/"/g, '&quot;')}" />
  <meta name="twitter:image" content="${image}" />
</head>
<body style="margin:0;background:#050506;color:#f5f5f7;font-family:system-ui;display:grid;place-items:center;min-height:100vh;text-align:center">
  <div>
    <h1 style="font-size:2rem;font-weight:600;letter-spacing:-0.02em">${title.replace(/</g, '&lt;')}</h1>
    <p style="color:#888">${description.replace(/</g, '&lt;')}</p>
  </div>
</body>
</html>`);
}
