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
  } else if (path.includes('lumenvelvet')) {
    title = 'Lumen Velvet — rankvault';
    description = 'A cascading quiet desk. Single local file with optional note and lock. Living accent, staggered Apple spring settles. Soft size warnings only — never hard limits. Polished Discord embeds on every share link.';
    theme = '#BF5AF2';
  } else if (path.includes('applequietharbor')) {
    title = 'Apple Quiet Harbor — rankvault';
    description = 'Drop a local file into the quiet harbor. Uploads straight to the public database with optional note and living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every share link.';
    theme = '#0A84FF';
  } else if (path.includes('lumenbreeze')) {
    title = 'Lumen Breeze — rankvault';
    description = 'A gentle breeze of local files. Cards settle with staggered Apple spring lifts and soft drift. Shared caption, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.';
    theme = '#5AC8FA';
  } else if (path.includes('lumenmosaic')) {
    title = 'Lumen Mosaic — rankvault';
    description = 'Compose a living collage of local images. Staggered Apple spring animations. Soft size warnings only. Polished Discord embeds on every published link.';
    theme = '#5AC8FA';
  } else if (path.includes('lumentimeline')) {
    title = 'Lumen Timeline — rankvault';
    description = 'A chronological flow of public shares with staggered Apple springs. Soft size warnings only. Polished Discord embeds on every link.';
    theme = '#BF5AF2';
  } else if (path.includes('lumennexus')) {
    title = 'Lumen Nexus — rankvault';
    description = 'Drop local files into a quiet interconnected nexus. Cards radiate and settle with staggered Apple spring lifts and soft connecting motion. Shared caption, living accent, per-item notes. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.';
    theme = '#0A84FF';
  } else if (path.includes('lumenorbit')) {
    title = 'Lumen Orbit — rankvault';
    description = 'Drop local files into a quiet circular orbit. Cards settle with staggered Apple spring lifts and soft rotation. Shared caption, living accent, per-item notes. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.';
    theme = '#BF5AF2';
  } else if (path.includes('lumenhorizondesk')) {
    title = 'Lumen Horizon Desk — rankvault';
    description = 'Drop local files into a layered horizon. Cards settle with staggered Apple springs and gentle depth. Shared caption, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.';
    theme = '#5AC8FA';
  } else if (path.includes('lumenfocus')) {
    title = 'Lumen Focus — rankvault';
    description = 'A quiet single-file focus desk. Large live preview, strong Apple spring motion, optional caption, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.';
    theme = '#0A84FF';
  } else if (path.includes('lumenrippledesk')) {
    title = 'Lumen Ripple Desk — rankvault';
    description = 'Drop local files into a quiet desk of gentle ripples. Cards float with staggered Apple spring lifts and soft concentric motion. Shared caption, living accent, soft size warnings only — never hard limits. Polished Discord embeds on every published link.';
    theme = '#5AC8FA';
  } else if (path.includes('lumenquietdrop')) {
    title = 'Lumen Quiet Drop — rankvault';
    description = 'Refined central vault for local file drops. Multiple files, shared caption, living accent, staggered Apple spring lifts. Soft size warnings only — never hard limits. Polished Discord embeds on every link that upload to the public database.';
    theme = '#0A84FF';
  } else if (path.includes('lumenaurora')) {
    title = 'Lumen Aurora — rankvault';
    description = 'Drop local files into a quiet horizontal aurora. Cards flow side-by-side with staggered Apple spring lifts and soft vertical drift. Shared caption, living accent, per-item notes, soft size warnings only — never hard limits. Polished Discord embeds on every link that upload to the public database.';
    theme = '#FF9F0A';
  } else if (path.includes('corevault')) {
    title = 'Core Vault — rankvault';
    description = 'Central refined vault for local file drops. Shared title, living accent, staggered Apple spring animations, soft size warnings only, Discord-ready links that upload to the public database.';
    theme = '#0A84FF';
  } else if (path.includes('lumengallery')) {
    title = 'Lumen Gallery — rankvault';
    description = 'Recent image shares cascade in a quiet masonry of light with staggered Apple spring animations. Drop local images. Soft size warnings only. Discord-ready links that upload to the public database.';
    theme = '#5AC8FA';
  } else if (path.includes('lumenriver')) {
    title = 'Lumen River — rankvault';
    description = 'Recent shares drift in a horizontal flowing river with staggered Apple spring lifts. Drop local files into a living center. Soft size warnings only. Discord-ready links that upload to the public database.';
    theme = '#0A84FF';
  } else if (path.includes('lumencurrent')) {
    title = 'Lumen Current — rankvault';
    description = 'Drop local files into a soft flowing current. Cards drift with sequential Apple spring lifts and gentle sequential motion. Shared caption, living accent, per-item notes. Soft size warnings only — never hard limits. Polished Discord embeds on every link that upload to the public database.';
    theme = '#FF9F0A';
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
