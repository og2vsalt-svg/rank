function esc(s) {
  return String(s || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#39;');
}

const SB_URL = 'https://tqfocdktvjuwoiyfgesb.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxZm9jZGt0dmp1d29peWZnZXNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5MDg0NTIsImV4cCI6MjEwNTQ4NDQ1Mn0.8TW4fQCQHc4c_xTNBEwOK3lSC9HYCbkTbfXuYQB-S8g';

async function fetchShare(id) {
  try {
    const res = await fetch(
      `${SB_URL}/rest/v1/public_shares?id=eq.${encodeURIComponent(id)}&select=name,mime,size,caption,meta,file_url&limit=1`,
      {
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  const url = new URL(req.url, `https://${req.headers.host}`);
  const path = url.pathname.toLowerCase();
  let title = 'rankvault — quiet file hosting';
  let description = 'Drop local files into a refined vault. Soft size warnings only — never hard limits. Polished Discord embeds on every share.';
  let image = 'https://rank-rivall.vercel.app/og.png';
  let type = 'website';
  let theme = '#0A84FF';

  if (path.includes('/s/')) {
    const id = path.split('/s/')[1]?.split('/')[0] || '';
    const share = id ? await fetchShare(id) : null;
    if (share) {
      title = (share.name || share.meta?.cardTitle || 'Shared drop') + ' — rankvault';
      description = share.caption || share.meta?.caption || 'A quiet file share from rankvault. Soft size warnings only. Polished Discord embed.';
      if (share.mime && share.mime.startsWith('image/') && share.file_url) {
        image = share.file_url;
      }
      theme = share.meta?.color || share.meta?.accent || theme;
    } else {
      title = 'Shared drop — rankvault';
      description = 'A quiet file share from rankvault. Soft size warnings only. Polished Discord embed.';
    }
  } else if (path.includes('lumenharbordesk')) {
    title = 'Lumen Harbor Desk — rankvault';
    description = 'Refined central harbor for local file drops. Shared caption, living accent, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#0A84FF';
  } else if (path.includes('silkwhispercascade')) {
    title = 'Silk Whisper Cascade — rankvault';
    description = 'Files settle in a quiet staggered cascade of alternating whispers. Shared title, living accent, per-item notes, Apple spring animations, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#AF52DE';
  } else if (path.includes('silkmeridian')) {
    title = 'Silk Meridian — rankvault';
    description = 'Files along a quiet vertical line. Alternating branches, shared title, living accent, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#5AC8FA';
  } else if (path.includes('quietechoesdesk')) {
    title = 'Quiet Echoes Desk — rankvault';
    description = 'Compose multiple quiet echoes. Shared title, living accent, staggered Apple springs, each published as a Discord-ready share. Soft notes only. Human-crafted.';
    theme = '#AF52DE';
  } else if (path.includes('silkcanopy')) {
    title = 'Silk Canopy — rankvault';
    description = 'Cascading multi-file canopy with living accent glow. Shared title, per-item notes, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#5AC8FA';
  }

  const safeTitle = esc(title);
  const safeDesc = esc(description);
  const safeImage = esc(image);
  const safeUrl = esc(url.toString());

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
  <meta name="theme-color" content="${theme}" />
  <style>body{background:#0b0b0d;color:#e5e5e5;font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;padding:2rem}a{color:${theme}}</style>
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
