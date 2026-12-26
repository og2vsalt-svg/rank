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

  if (path.includes('/s/')) {
    title = 'Shared drop — rankvault';
    description = 'A quiet file share from rankvault. Soft size warnings only. Polished Discord embed.';
  } else if (path.includes('silkhorizon')) {
    title = 'Silk Horizon — rankvault';
    description = 'Quiet horizon for multi-file drops. Shared title and caption, staggered Apple-style springs, live Discord embed preview. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('lumendesk')) {
    title = 'LumenDesk — rankvault';
    description = 'Batch light drops of multiple local files with per-file captions. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style springs.';
  } else if (path.includes('nexus')) {
    title = 'Nexus — rankvault';
    description = 'Centered file hosting. Drop local files, publish to the database, copy a Discord-ready link. Soft size warnings only — never hard limits. Human-crafted Apple-style springs.';
  } else if (path.includes('quietnote')) {
    title = 'Quiet Note — rankvault';
    description = 'Compose a quiet note and publish it as a Discord-ready share. Soft guidance only. Apple-style springs. Human-crafted.';
  } else if (path.includes('aetherwhisperboard')) {
    title = 'Aether Whisper Board — rankvault';
    description = 'Quiet public short notes stored in the database. Soft character guidance only — never hard limits. Sleek Apple-style animations. Human-crafted.';
  } else if (path.includes('applevaultdesk')) {
    title = 'Apple Vault Desk — rankvault';
    description = 'Refined multi-file drop. Free reorder, shared title and caption, per-file notes, accent color, live Discord-style preview, staggered Apple springs. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('nimbussilk')) {
    title = 'Nimbus Silk — rankvault';
    description = 'Soft silk nest for multi-file drops. Free reorder, shared title and caption, per-file silk threads, staggered Apple springs, polished Discord embeds. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('lumenprismdesk')) {
    title = 'Lumen Prism Desk — rankvault';
    description = 'Living spectrum multi-file drop. Per-file colors, shared title and notes, staggered Apple-style springs, polished Discord embeds. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('quiethorizonnest')) {
    title = 'Quiet Horizon Nest — rankvault';
    description = 'Calm nest for multi-file drops. Free reorder, shared title and caption, per-file notes, staggered Apple springs, polished Discord embeds. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('lumendirect')) {
    title = 'Lumen Direct — rankvault';
    description = 'Direct luminous multi-file share. Upload local files to the vault with soft size warnings only — never hard limits. Polished Discord embeds, Apple-style springs. Human-crafted.';
  } else if (path.includes('prismsilk')) {
    title = 'Prism Silk — rankvault';
    description = 'Silk-soft prism multi-file drop. Shared title and caption, per-file silk notes, staggered Apple-style springs, polished Discord embeds. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('aetherhorizonloom')) {
    title = 'Aether Horizon Loom — rankvault';
    description = 'Refined multi-file horizon weaving. Shared title and thread, per-file strands, staggered Apple-style springs, polished Discord embeds. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('aethersilknexus')) {
    title = 'Aether Silk Nexus — rankvault';
    description = 'Woven multi-file drop. Shared silk notes, per-file threads, staggered Apple-style springs, polished Discord embeds. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('prismecho')) {
    title = 'Prism Echo — rankvault';
    description = 'Spectrum-echo multi-file drop. Shared title, caption, per-file notes, staggered Apple-style springs, live Discord embed preview. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('velvetspectrum')) {
    title = 'Velvet Spectrum — rankvault';
    description = 'Soft spectrum for quiet drops. Auto-gradient accents, per-file notes, live Discord-style previews, staggered Apple-style springs. Soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('lumenforge')) {
    title = 'Lumen Forge — rankvault';
    description = 'Compose a refined share. Shape title, caption, color, then drop a local file. Live Discord-style preview. Soft size warnings only — never hard limits. Apple-style springs.';
  } else if (path.includes('auroranexus')) {
    title = 'Aurora Nexus — rankvault';
    description = 'Soft aurora multi-file drop. Live Discord embed preview, staggered Apple-style springs, soft size warnings only — never hard limits. Human-crafted.';
  } else if (path.includes('prismloom')) {
    title = 'Prism Loom — rankvault';
    description = 'Spectrum-weaving multi-file drop with live Discord embeds and staggered Apple springs. Soft size warnings only.';
  } else if (path.includes('silknexus')) {
    title = 'Silk Nexus — rankvault';
    description = 'Smooth central multi-file drop with live Discord preview and staggered springs. Soft size warnings only.';
  } else if (path.includes('echotimeline')) {
    title = 'Echo Timeline — rankvault';
    description = 'Animated vertical timeline of recent public shares with Discord embeds and staggered springs.';
  } else if (path.includes('lumenquiet')) {
    title = 'Lumen Quiet — rankvault';
    description = 'Quiet multi-file berth. Drop local files into a calm frosted surface. Soft size warnings only — never hard limits. Polished Discord embeds. Human-crafted Apple-style springs.';
  } else if (path.includes('lumengallery')) {
    title = 'Lumen Gallery — rankvault';
    description = 'Arrange local images in a luminous gallery. Soft Apple-style springs on frosted glass. Publishes with polished Discord embeds. Soft size warnings only — never hard limits.';
  } else if (path.includes('quietharbor')) {
    title = 'Quiet Harbor — rankvault';
    description = 'A calm multi-file berth. Shape the embed, then drop local files. Soft size warnings only. Polished Discord embeds.';
  } else if (path.includes('lumendrop')) {
    title = 'Lumen Drop — rankvault';
    description = 'Luminous multi-file drops with living light. Soft size warnings only. Discord-ready shares.';
  } else if (path.includes('spectrumdesk')) {
    title = 'Spectrum Desk — rankvault';
    description = 'Arrange local drops along a living spectrum of light. Soft Apple-style springs on frosted glass. Polished Discord embeds.';
  } else if (path.includes('silksequence')) {
    title = 'Silk Sequence — rankvault';
    description = 'Smooth ordered multi-file drops. Drop local files in sequence with staggered Apple-style springs. Soft size warnings only — never hard limits. Every link ships with a polished Discord embed.';
  } else if (path.includes('echohaven')) {
    title = 'Echo Haven — rankvault';
    description = 'Echoing multi-file haven. Shared caption, accent color, staggered Apple springs, polished Discord embeds on every thread. Soft size warnings only — never hard limits. Human-crafted.';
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
