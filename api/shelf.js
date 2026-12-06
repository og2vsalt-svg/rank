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
  } else if (path.includes('/quietfrostdesk')) {
    title = 'Quiet Frost Desk — rankvault';
    description = 'Drop local files onto a refined frosted desk. They settle with staggered Apple-style springs. Attach a quiet note to each. Shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/lumenlattice')) {
    title = 'Lumen Lattice — rankvault';
    description = 'Drop local files into a refined lattice. They settle in a soft grid with staggered Apple-style springs. Attach a quiet note to each. Shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/lumencompass')) {
    title = 'Lumen Compass — rankvault';
    description = 'Drop local files. They arrange themselves around a quiet center with staggered Apple-style springs. Each carries a direction and its own note. Shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/quietcore')) {
    title = 'Quiet Core — rankvault';
    description = 'Drop local files into a refined central experience. They settle with staggered Apple-style springs. Attach a quiet note to each file. Shared caption optional. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/lumensilkconstellation')) {
    title = 'Lumen Silk Constellation — rankvault';
    description = 'Drop local files into a living silk constellation. Stars settle with staggered Apple-style springs and soft silk threads. Attach a quiet note to each. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/lumenquietorbit')) {
    title = 'Lumen Quiet Orbit — rankvault';
    description = 'Drop local files into a living circular orbit. Each settles with a staggered Apple-style spring and soft glow around a shared title. Attach a quiet note to each. Soft size warnings only. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/quietsequencehorizon')) {
    title = 'Quiet Sequence Horizon — rankvault';
    description = 'Drop local files into a living numbered sequence. Each step settles with staggered Apple-style springs and carries its own quiet note. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.';
  } else if (path.includes('/quietcrystalribbon')) {
    title = 'Quiet Crystal Ribbon — rankvault';
    description = 'Drop local files into a living crystal ribbon. They settle in a flowing sequence with staggered Apple-style springs and soft refraction glows. Attach a quiet note to each. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.';
  } else if (path.includes('/lumenauroraweave')) {
    title = 'Lumen Aurora Weave — rankvault';
    description = 'Drop local files. They settle in a living cascade with staggered Apple springs and shifting aurora glows. Attach a quiet note to each. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.';
  } else if (path.includes('/lumentimeline')) {
    title = 'Lumen Timeline — rankvault';
    description = 'Drop local files into a living vertical timeline. Attach a quiet note to each step. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.';
  } else if (path.includes('/quietmosaicstudio')) {
    title = 'Quiet Mosaic Studio — rankvault';
    description = 'Drop local files into a living mosaic. Give each tile its own note and accent. Soft size warnings only. Every tile becomes a polished Discord embed link. Apple-style springs on frosted glass.';
  } else if (path.includes('/lumenprismpath')) {
    title = 'Lumen Prism Path — rankvault';
    description = 'Drop local files into a living sequential prism path. Each step refracts with its own accent and soft spring arrival. Attach a quiet note. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.';
  } else if (path.includes('/lumencore')) {
    title = 'Lumen Core — rankvault';
    description = 'Drop local files into a living central core. They settle in soft orbiting springs under one shared title, caption, and blue accent. Attach a quiet note to each. Every resulting link ships with a polished Discord embed. Soft size warnings only.';
  } else if (path.includes('/lumenripple')) {
    title = 'Lumen Ripple — rankvault';
    description = 'Drop local files. They expand outward in soft concentric ripples under one shared title, caption, and cyan accent. Attach a quiet note to each. Every resulting link ships with a polished Discord embed. Soft size warnings only.';
  } else if (path.includes('/lumentide')) {
    title = 'Lumen Tide — rankvault';
    description = 'Drop local files. They wash in with staggered wave springs under one shared title, caption, and soft blue accent. Attach a quiet note to each. Every resulting link ships with a polished Discord embed. Soft size warnings only.';
  } else if (path.includes('/aetherorchard')) {
    title = 'Aether Orchard — rankvault';
    description = 'Plant local files into a living orchard. They grow with soft spring motion under one shared title, caption, and green accent. Attach a quiet note to each tree. Every resulting link ships with a polished Discord embed. Soft size warnings only.';
  } else if (path.includes('/quietsilkpath')) {
    title = 'Quiet Silk Path — rankvault';
    description = 'Drop local files into a living sequential silk path. Attach a quiet note to each step. Shared title and soft accent. Soft size warnings only. Every step becomes a polished Discord embed link. Apple-style springs on frosted glass.';
  } else if (path.includes('/aetherhalo')) {
    title = 'Aether Halo — rankvault';
    description = 'Drop several local files into an orbital aether halo with staggered Apple-style springs. Shared caption. Soft size warnings only. Every resulting link ships with a polished Discord embed.';
  } else if (path.includes('/quiethalo')) {
    title = 'Quiet Halo — rankvault';
    description = 'Drop local files. They settle into a soft orbiting halo of glass. Give each a quiet note. Soft size warnings only. Every link unfurls a polished Discord card. Apple-style spring motion.';
  } else if (path.includes('/lumenstory')) {
    title = 'Lumen Story — rankvault';
    description = 'Write a living multi-chapter story. Each chapter seals as its own polished .txt share with Discord embeds. Shared title and accent. Soft size warnings only. Apple-style springs on frosted glass.';
  } else if (path.includes('/horizonstudio')) {
    title = 'Horizon Studio — rankvault';
    description = 'Drop local files into a living studio. Annotate each with a quiet note and accent. Soft size warnings only. Every link ships with polished Discord embeds.';
  } else if (path.includes('/whispercascade')) {
    title = 'Whisper Cascade — rankvault';
    description = 'Drop local files into a living cascade. Attach a quiet note to each step. Shared caption and accent. Soft size warnings only. Every step becomes a polished Discord embed link.';
  } else if (path.includes('/aetherframe')) {
    title = 'Aether Frame — rankvault';
    description = 'Drop local files into a living frame with soft spring borders. Shared caption and accent. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/quietsequence')) {
    title = 'Quiet Sequence — rankvault';
    description = 'Drop local files into a living numbered sequence. Attach a quiet note to each step. Soft size warnings only. Every step becomes a polished Discord embed link.';
  } else if (path.includes('/lumennest')) {
    title = 'Lumen Nest — rankvault';
    description = 'Drop local files into a living nest. Soft concentric rings with Apple-style springs. Shared caption. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/prismboard')) {
    title = 'Prism Board — rankvault';
    description = 'Drop local files into a living pinboard. Each gets its own quiet note. Shared caption optional. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumenveil')) {
    title = 'Lumen Veil — rankvault';
    description = 'Drop local files that reveal themselves with gentle spring veils. Shared caption optional. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/aetherquietledger')) {
    title = 'Aether Quiet Ledger — rankvault';
    description = 'Drop local files into a living ledger. Numbered entries, per-file notes, shared caption. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/quietforge')) {
    title = 'Quiet Forge — rankvault';
    description = 'Drop one local file into a quiet forge. Shape a note and accent. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumenworkshop')) {
    title = 'Lumen Workshop — rankvault';
    description = 'Interactive multi-file workshop. Drop local files, add notes, reorder, publish a collection. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumensanctum')) {
    title = 'Lumen Sanctum — rankvault';
    description = 'Drop local files into a living sanctum. Soft spring orbits, shared title and quiet vow. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/prismloom')) {
    title = 'Prism Loom — rankvault';
    description = 'Drop local files into a living prism loom. Each thread carries its own accent. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumencodex')) {
    title = 'Lumen Codex — rankvault';
    description = 'Living sequential pages of files and notes with page-turn springs. Shared title. Soft size warnings only. Every page becomes a polished Discord embed link.';
  } else if (path.includes('/aetheratlas')) {
    title = 'Aether Atlas — rankvault';
    description = 'Spatial floating constellation of recent shares. Drop new files into the center. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/aurorahorizon')) {
    title = 'Aurora Horizon — rankvault';
    description = 'Drop local files that settle on a living horizon with aurora glows and Apple-style springs. Shared caption. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/quietfold')) {
    title = 'Quiet Fold — rankvault';
    description = 'Drop local files that fold into a quiet volume with page-turn springs. Shared note. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumenecho')) {
    title = 'Lumen Echo — rankvault';
    description = 'Drop a local file or write a note. It settles into a living echo with Apple-style springs. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumendrop')) {
    title = 'Lumen Drop — rankvault';
    description = 'Refined multi-file drop with live previews. Shared caption. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/silkloom')) {
    title = 'Silk Loom — rankvault';
    description = 'Drop local files into flowing silk threads. Shared note and living accent. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/orbitdesk')) {
    title = 'Orbit Desk — rankvault';
    description = 'Drop local files into a living orbit. Shared note and accent glow. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumenjournal')) {
    title = 'Lumen Journal — rankvault';
    description = 'Write quiet pages that become polished .txt share in sequence. Soft length notes only. Discord embeds on every link.';
  } else if (path.includes('/spectrumhaven')) {
    title = 'Spectrum Haven — rankvault';
    description = 'Drop local files into a living spectrum. Each carries its own accent. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/linkhaven')) {
    title = 'Link Haven — rankvault';
    description = 'Share any external URL with a custom title, caption, and accent. Live Discord embed preview. Soft notes only. Professional embeds on every link.';
  } else if (path.includes('/prismhorizon')) {
    title = 'Prism Horizon — rankvault';
    description = 'Drop local files into a living prism horizon. Each carries its own spectrum accent. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/lumenspectrum')) {
    title = 'Lumen Spectrum — rankvault';
    description = 'Multi-file drop with per-file spectrum accents. Living color board. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/quietannotatebatch')) {
    title = 'Quiet Annotate Batch — rankvault';
    description = 'Drop local files, attach a quiet note and accent to each. Soft size warnings only. Polished Discord embeds on every link.';
  } else if (path.includes('/voicedesk')) {
    title = 'Voice Desk — rankvault';
    description = 'Record a quiet voice note and publish it as a polished share. Soft size notes only. Discord embeds on every link.';
  } else if (path.includes('/polaroidstill')) {
    title = 'Polaroid Still — rankvault';
    description = 'Turn any image into a quiet polaroid with caption. Soft size warnings only. Polished Discord embeds.';
  } else if (path.includes('/mediahaven')) {
    title = 'Media Haven — rankvault';
    description = 'Quiet drops for audio, video, and images with native players. Soft size notes only. Polished Discord embeds on every link.';
  } else if (path.includes('/annotationdesk')) {
    title = 'Annotation Desk — rankvault';
    description = 'Drop one file and attach quiet annotations. Soft size warnings only. Polished Discord embeds.';
  } else if (path.includes('/quietboard')) {
    title = 'Quiet Board — rankvault';
    description = 'Living public board for notes and files. Soft size warnings only. Every post ships with polished Discord embeds.';
  } else if (path.includes('/lumenplayer')) {
    title = 'Lumen Player — rankvault';
    description = 'Quiet media haven for public audio and video. Soft size notes only. Polished Discord embeds on every link.';
  } else if (path.includes('/qratlas')) {
    title = 'QR Atlas — rankvault';
    description = 'Generate stylized QR codes for any share. Soft notes only. Links ship with polished Discord embeds.';
  } else if (path.includes('/quietdock')) {
    title = 'Quiet Dock — rankvault';
    description = 'Sequential multi-file arrivals with optional lock. Soft size warnings only. Polished Discord embeds.';
  } else if (path.includes('/vault')) {
    title = 'File Vault — rankvault';
    description = 'Local + cloud files. Soft warnings for large drops. Full search, folders, starring.';
  } else if (path.includes('/share')) {
    title = 'Recent Shares — rankvault';
    description = 'Public shares with Discord embeds on every link.';
  } else if (path === '/' || path === '/home') {
    title = 'rankvault — private file hosting';
    description = 'Drop anything. Share quietly. Soft size warnings only. Polished Discord embeds on every link.';
  }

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
<body style="margin:0;background:#050506;color:#f5f5f7;font-family:system-ui;display:grid;place-items-center;min-height:100vh;text-align:center">
  <div>
    <h1 style="font-size:2rem;font-weight:600;letter-spacing:-0.02em">${safeTitle}</h1>
    <p style="color:#888">${safeDesc}</p>
  </div>
</body>
</html>`);
}
