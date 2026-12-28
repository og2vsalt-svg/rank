function esc(s) {
  return String(s || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#39;');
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
    title = 'Shared drop — rankvault';
    description = 'A quiet file share from rankvault. Soft size warnings only. Polished Discord embed.';
  } else if (path.includes('silkcanopy')) {
    title = 'Silk Canopy — rankvault';
    description = 'Cascading multi-file canopy with living accent glow. Shared title, per-item notes, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#5AC8FA';
  } else if (path.includes('lumenquietmosaic')) {
    title = 'Lumen Quiet Mosaic — rankvault';
    description = 'Refined multi-image mosaic. Shared title, living accent, per-item notes, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#5AC8FA';
  } else if (path.includes('lumensilkvault')) {
    title = 'Lumen Silk Vault — rankvault';
    description = 'Refined silk-lumen multi-file vault. Living accent, staggered Apple springs, soft size warnings only, Discord-ready links. Human-crafted.';
    theme = '#64D2FF';
  } else if (path.includes('lumenrelay')) {
    title = 'Lumen Relay — rankvault';
    description = 'Sequential multi-file relay. Shared pulse note, living accent, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
    theme = '#5AC8FA';
  } else if (path.includes('quiettransfer')) {
    title = 'Quiet Transfer — rankvault';
    description = 'Quiet file transfer. Drop local files with shared title, living accent, per-item notes, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('silkhorizon')) {
    title = 'Silk Horizon — rankvault';
    description = 'Quiet horizon for multi-file drops. Shared title and caption, staggered Apple-style springs, live Discord embed preview. Soft size warnings only — never hard limits. Human-crafted.';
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
