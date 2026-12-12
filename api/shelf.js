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
  let title = 'rankvault — private file hosting';
  let description = 'Drop local files. Soft size warnings only. Polished Discord embeds on every share link.';
  let image = `${proto}://${host}/og.png`;
  let type = 'website';

  const path = (req.url || '/').split('?')[0];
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
  } else if (path.includes('/quietlumenhorizon')) {
    title = 'Quiet Lumen Horizon — rankvault';
    description = 'Drop local files. They settle into a living horizon of frosted glass cards with soft Apple-style springs. Shared title, per-file quiet notes, live image previews, warm or cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenwaterfall')) {
    title = 'Quiet Lumen Waterfall — rankvault';
    description = 'Drop local files. They tumble into a living waterfall of frosted glass cards with soft Apple-style springs. Shared title, per-card notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumentidepool')) {
    title = 'Quiet Lumen Tidepool — rankvault';
    description = 'Drop local files. They settle into a living tidepool of rippling frosted glass circles you can gently expand with soft Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumennestdesk')) {
    title = 'Quiet Lumen Nest Desk — rankvault';
    description = 'Drop several local files. They settle into a living free-form nest of frosted glass cards you can gently drag with soft Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenequinox')) {
    title = 'Quiet Lumen Equinox — rankvault';
    description = 'Drop local files. They settle into a living equinox arc of frosted glass cards you can gently tilt with soft Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenechodesk')) {
    title = 'Quiet Lumen Echo Desk — rankvault';
    description = 'Drop several local files. They settle into a living vertical echo of frosted glass cards that ripple outward with staggered Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.';
  } else if (path.includes('/quietlumenechopath')) {
    title = 'Quiet Lumen Echo Path — rankvault';
    description = 'Drop several local files. They settle into a living vertical path of frosted glass cards with staggered Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietlumenpile')) {
    title = 'Quiet Lumen Pile — rankvault';
    description = 'Drop several local files. They settle into a living vertical pile of frosted glass cards with staggered Apple-style springs. Shared title, per-card quiet notes, cool accents. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietlumenspiral')) {
    title = 'Quiet Lumen Spiral — rankvault';
    description = 'Drop several local files. They settle into a living spiral of frosted glass cards with staggered Apple-style springs. Shared title, per-file quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietsilkprism')) {
    title = 'Quiet Silk Prism — rankvault';
    description = 'Drop local files. They fold into a living silk prism of frosted glass panels with staggered Apple-style springs. Shared title, per-file quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietappleorbit')) {
    title = 'Quiet Apple Orbit — rankvault';
    description = 'Drop several local files. They settle into a living orbit of frosted glass cards with staggered Apple-style springs. Shared title, quiet notes, and cool accent. Soft size warnings only — never hard limits. Every link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietapplefolio')) {
    title = 'Quiet Apple Folio — rankvault';
    description = 'Drop several local files into a living Apple-style folio of floating glass cards. They settle with staggered springs on frosted glass. Shared title, caption, and cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietwhisperdesk')) {
    title = 'Quiet Whisper Desk — rankvault';
    description = 'Drop a local file onto the quiet desk. It settles as a soft whisper in the recent archive. Optional quiet note and accent color. Soft size warnings only — never hard limits. Every share link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietnebula')) {
    title = 'Quiet Nebula — rankvault';
    description = 'Drop local files as soft glowing nebula clouds. They drift with quiet Apple-style springs on frosted glass. Attach a quiet note to each. Shared title, caption, and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/lumenhorizoncanvas')) {
    title = 'Lumen Horizon Canvas — rankvault';
    description = 'Drop local files onto a living horizon canvas. They arrive with staggered Apple-style springs on frosted glass. Attach a quiet note to each. Shared title, caption, and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  } else if (path.includes('/quietfrostdesk')) {
    title = 'Quiet Frost Desk — rankvault';
    description = 'Drop local files onto a refined frosted desk. They settle with staggered Apple-style springs. Attach a quiet note to each. Shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/quietlumendrift')) {
    title = 'Quiet Lumen Drift — rankvault';
    description = 'Drop several local files. They settle into a living horizontal drift of frosted glass cards with staggered Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.';
  }
  // Additional path-specific embeds continue for the full suite of desks and experiences.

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
