export default async function handler(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL || 'https://tqfocdktvjuwoiyfgesb.supabase.co';
  const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

  if (!supabaseKey) {
    return res.status(500).json({ error: 'Configuration missing' });
  }

  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    'Content-Type': 'application/json',
  };

  if (req.method === 'GET') {
    const r = await fetch(`${supabaseUrl}/rest/v1/whispers?select=*&order=created_at.desc&limit=32`, { headers });
    const data = await r.json();
    return res.status(r.status).json(data);
  }

  if (req.method === 'POST') {
    const body = req.body;
    if (!body?.body || typeof body.body !== 'string' || body.body.trim().length === 0) {
      return res.status(400).json({ error: 'Body required' });
    }
    if (body.body.length > 280) {
      return res.status(400).json({ error: 'Soft limit: keep under 280 characters' });
    }
    const r = await fetch(`${supabaseUrl}/rest/v1/whispers`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify({ body: body.body.trim(), accent: body.accent || '#0A84FF' }),
    });
    return res.status(r.status).json({ ok: r.ok });
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).end();
}
