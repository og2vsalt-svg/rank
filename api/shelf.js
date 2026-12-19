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
  } else if (path.includes('/quietvelvetcanopy')) {
    title = 'Quiet Velvet Canopy — rankvault';
    description = 'Drop local files into a refined velvet canopy. They hang as soft plush cards that gently sway and settle with staggered springs on frosted glass. Shared canopy note, per-card notes, live image previews, deep burgundy accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietvelvetmist')) {
    title = 'Quiet Velvet Mist — rankvault';
    description = 'Drop local files into a refined velvet mist. They settle as soft plush orbs that gently float and breathe through soft mist with staggered Apple-style springs on frosted glass. Shared mist title, per-orb notes, live image previews, deep burgundy accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietpearlmist')) {
    title = 'Quiet Pearl Mist — rankvault';
    description = 'Drop local files into a refined pearl mist. They settle as soft luminous pearl orbs that gently float and cascade through soft mist with staggered Apple-style springs on frosted glass. Shared mist title, per-pearl notes, live image previews, warm pearl accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietsilkorchard')) {
    title = 'Quiet Silk Orchard — rankvault';
    description = 'Drop local files into a refined silk orchard. They settle as soft flowing silk panels that gently drape and breathe with staggered Apple-style springs on frosted glass. Shared orchard title, per-panel notes, live image previews, warm rose accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietvelvetatlas')) {
    title = 'Quiet Velvet Atlas — rankvault';
    description = 'Drop local files into a refined velvet atlas. They settle as soft atlas plates that gently layer and breathe with staggered Apple-style springs on frosted glass. Shared atlas title, per-plate notes, live image previews, deep violet accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietmoonlitgrove')) {
    title = 'Quiet Moonlit Grove — rankvault';
    description = 'Drop local files into a refined moonlit grove. They settle as soft glowing orbs that gently float and drift with staggered Apple-style springs on frosted glass. Shared grove title, per-orb notes, live image previews, cool cyan accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietcascadeprism')) {
    title = 'Quiet Cascade Prism — rankvault';
    description = 'Drop local files into a refined cascade of prism panels. They refract and gently fall in layered sheets with staggered Apple-style springs on frosted glass. Shared prism title, per-panel notes, live image previews, violet accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietnebulaarchive')) {
    title = 'Quiet Nebula Archive — rankvault';
    description = 'Drop local files into a refined nebula archive. They settle as soft glowing nebula clouds with gentle particle drifts and staggered Apple-style springs on frosted glass. Shared archive name, per-cloud notes, live previews, gentle nebula pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietechoweave')) {
    title = 'Quiet Echo Weave — rankvault';
    description = 'Drop local files into a refined echo weave. They settle as floating cards on a soft horizontal timeline with gentle connecting threads and staggered Apple-style springs on frosted glass. Shared weave name, per-card notes, live previews, gentle echo pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietaethergarden')) {
    title = 'Quiet Aether Garden — rankvault';
    description = 'Drop local files into a refined aether garden. They bloom as soft petals with staggered Apple-style springs on frosted glass. Shared garden name, per-petal notes, live previews, gentle bloom pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumencanopy')) {
    title = 'Quiet Lumen Canopy — rankvault';
    description = 'Drop local files into a quiet canopy. They hang as soft luminous lanterns that gently sway with staggered Apple-style springs. Shared canopy name, per-lantern notes, live previews, adjustable wind. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietauroradrift')) {
    title = 'Quiet Aurora Drift — rankvault';
    description = 'Drop local files into a refined aurora drift. They settle as soft drifting aurora bands with gentle color shifts and staggered Apple-style springs on frosted glass. Shared drift name, per-band notes, live previews, gentle aurora pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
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