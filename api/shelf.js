export default function handler(req, res) {
  const host = req.headers.host || 'rank.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const url = `${proto}://${host}${req.url || '/'}`;
  const title = 'rankvault — private file hosting';
  const description = 'Drop local files. Soft size warnings only. Polished Discord embeds on every share link.';
  const image = `${proto}://${host}/og.png`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60');
  res.status(200).send(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
</head>
<body style="margin:0;background:#050506;color:#f5f5f7;font-family:system-ui;display:grid;place-items:center;min-height:100vh;text-align:center">
  <div>
    <h1 style="font-size:2rem;font-weight:600;letter-spacing:-0.02em">rankvault</h1>
    <p style="color:#888">Private file hosting</p>
  </div>
</body>
</html>`);
}
