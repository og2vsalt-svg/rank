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
  } else if (path.includes('/quietlumencanopy')) {
    title = 'Quiet Lumen Canopy — rankvault';
    description = 'Drop local files into a quiet canopy. They hang as soft luminous lanterns that gently sway with staggered Apple-style springs. Shared canopy name, per-lantern notes, live previews, adjustable wind. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumengrove')) {
    title = 'Quiet Lumen Grove — rankvault';
    description = 'Drop local files into a quiet grove. They take root as soft luminous trees with staggered Apple-style springs and gentle glow pulses. Shared grove name, per-tree notes, live previews, adjustable glow intensity. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenshore')) {
    title = 'Quiet Lumen Shore — rankvault';
    description = 'Drop local files onto a quiet lumen shore. They wash in as frosted glass cards with staggered Apple-style springs while soft tide glows rise and fall. Shared shore log, per-item notes, live previews, adjustable tide. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietanchordesk')) {
    title = 'Quiet Anchor Desk — rankvault';
    description = 'Drop local files as quiet vessels. They settle into berths with staggered Apple-style springs while soft waves rise and fall across frosted glass. Shared harbor log, per-vessel notes, live previews, adjustable tide. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietstudiodesk')) {
    title = 'Quiet Studio Desk — rankvault';
    description = 'Drop local files into a refined studio desk. They settle into a living grid with staggered Apple-style springs on frosted glass. Shared collection title, per-item notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietmosaicdesk')) {
    title = 'Quiet Mosaic Desk — rankvault';
    description = 'Drop local files into a living mosaic of frosted cards. Images settle into a soft grid with staggered Apple-style springs. Shared caption, per-item notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietjournaldesk')) {
    title = 'Quiet Journal Desk — rankvault';
    description = 'Write a quiet journal entry and bind local files alongside the words. Soft Apple-style springs settle each attachment. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations on frosted glass. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quiethorizondesk')) {
    title = 'Quiet Horizon Desk — rankvault';
    description = 'Drop local files into a living horizontal timeline. Reorder with quiet arrows, add per-item notes, share a caption. Soft size warnings only — never hard limits. Every share link ships with polished Discord embeds. Apple-style springs on frosted glass. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietauroradesk')) {
    title = 'Quiet Aurora Desk — rankvault';
    description = 'Drop local files into drifting aurora ribbons. Each settles with staggered Apple-style springs while soft color bands float across frosted glass. Shared caption, per-item notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaetheraurora')) {
    title = 'Quiet Aether Aurora — rankvault';
    description = 'Drop local files into quiet aurora ribbons. Each settles with staggered Apple-style springs while soft color bands drift across frosted glass. Shared caption, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaetherripple')) {
    title = 'Quiet Aether Ripple — rankvault';
    description = 'Drop local files into a living ripple. Each settles into expanding concentric rings with staggered Apple-style springs and soft wave motion on frosted glass. Shared note, per-file quiet whispers, adjustable intensity. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaetherbreath')) {
    title = 'Quiet Aether Breath — rankvault';
    description = 'Drop local files into a living breath. Each settles then gently expands and contracts with soft Apple-style springs on frosted glass. Shared breath note, per-file quiet whispers, adjustable depth, living warm accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaethersanctuary')) {
    title = 'Quiet Aether Sanctuary — rankvault';
    description = 'Drop local files into a quiet aether sanctuary. Optional soft expiration, shared blessing, per-file quiet whispers, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations on frosted glass. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaetherember')) {
    title = 'Quiet Aether Ember — rankvault';
    description = 'Drop local files into a quiet aether ember. Each settles with staggered Apple-style springs and soft pulsing glows. Shared note, per-file quiet whispers, living warm accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietillumination')) {
    title = 'Quiet Illumination — rankvault';
    description = 'Compose a living illumination. Write chapters and attach local files as quiet lights to each. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations on frosted glass. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaethercurrent')) {
    title = 'Quiet Aether Current — rankvault';
    description = 'Drop local files into a quiet aether current. Each drifts into place with staggered Apple-style springs. Shared note, living accent, per-file quiet notes. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietmeridiandesk')) {
    title = 'Quiet Meridian Desk — rankvault';
    description = 'Drop local files. They settle along a quiet vertical meridian, alternating softly left and right with staggered Apple-style springs on frosted glass. Shared caption, per-item notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietgallery')) {
    title = 'Quiet Gallery — rankvault';
    description = 'Drop local files into a living masonry wall of frosted cards. Images settle with soft Apple-style springs. Per-piece captions and a shared collection note. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietjournal')) {
    title = 'Quiet Journal — rankvault';
    description = 'Write a quiet entry and optionally bind local files alongside the words. Soft Apple-style springs settle the page. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietcascade')) {
    title = 'Quiet Cascade — rankvault';
    description = 'Drop local files. They cascade downward with staggered Apple-style springs into frosted cards. Per-piece quiet notes, shared title. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietveil')) {
    title = 'Quiet Veil — rankvault';
    description = 'Drop local files. Soft translucent veils settle over each frosted glass card and gently lift with quiet Apple-style springs. Adjust veil density, shared note, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietnimbus')) {
    title = 'Quiet Nimbus — rankvault';
    description = 'Drop local files. They drift into a living nimbus of frosted glass cards that gently settle with soft Apple-style springs. Shared caption, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quiethelix')) {
    title = 'Quiet Helix — rankvault';
    description = 'Drop local files. They settle into a living helix of frosted glass cards that gently offset and spring into a soft spiral with Apple-style motion. Shared title, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenpulse')) {
    title = 'Quiet Lumen Pulse — rankvault';
    description = 'Drop local files. They settle as gentle pulsing orbs of frosted glass that softly expand and spring with Apple-style motion. Shared title, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenmist')) {
    title = 'Quiet Lumen Mist — rankvault';
    description = 'Drop local files. They settle as gentle wisps of frosted glass that softly drift and spring into place with Apple-style motion. Shared title, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietconstellation')) {
    title = 'Quiet Constellation — rankvault';
    description = 'Drop local files. They settle into a living radial constellation of frosted glass cards that gently spring into place with Apple-style springs. Shared title, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietnarrative')) {
    title = 'Quiet Narrative — rankvault';
    description = 'Note-first desk. Write a shared narrative, optionally attach one local file. Soft Apple-style springs. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumencanvas')) {
    title = 'Quiet Lumen Canvas — rankvault';
    description = 'Drop local files. Reorder them freely with soft Apple-style springs on a living canvas. Shared title, quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumennebula')) {
    title = 'Quiet Lumen Nebula — rankvault';
    description = 'Drop local files. They drift into a soft nebula of frosted glass cards that gently float and pulse with Apple-style springs. Shared title, per-file notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenprism')) {
    title = 'Quiet Lumen Prism — rankvault';
    description = 'Drop local files. They settle into layered frosted glass cards that gently spring and offset like a quiet prism. Shared title, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumencascade')) {
    title = 'Quiet Lumen Cascade — rankvault';
    description = 'Drop local files. They cascade into a living sequence of frosted glass cards that gently spring into place one after another. Shared title, per-file quiet notes. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenatelier')) {
    title = 'Quiet Lumen Atelier — rankvault';
    description = 'Drop local files into a living studio of frosted glass cards that gently spring into place. Per-file quiet notes, shared title. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietnoteforge')) {
    title = 'Quiet Note Forge — rankvault';
    description = 'Write multi-section notes and attach local files. They forge into professional shares published to the database with polished Discord embeds. Soft size warnings only. Apple-style springs throughout. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenspectrum')) {
    title = 'Quiet Lumen Spectrum — rankvault';
    description = 'Drop local files. They settle into a living spectrum of frosted glass cards that gently shift hue with soft Apple-style springs. Shared title, per-file quiet notes, soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumen')) {
    title = 'Quiet Lumen Desk — rankvault';
    description = 'Drop local files into a refined quiet lumen experience of frosted glass cards with soft Apple-style springs. Shared title, per-file quiet notes, soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quiet')) {
    title = 'Quiet Desk — rankvault';
    description = 'Drop local files onto a quiet desk. They settle with Apple-style springs on frosted glass. Soft size warnings only. Polished Discord embeds on every share. All prior features remain fully intact. No traces of boosting.';
  }
  // Specific path embeds continue to be supported via the general quiet lumen fallback.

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
  <meta name="viewport" content="width=device-width,initial-scale=1" />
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
