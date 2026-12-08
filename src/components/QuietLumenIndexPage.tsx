import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietLumenIndexPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(80);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load index');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return shares.filter((s) => {
      const matchQ =
        !query ||
        (s.name || '').toLowerCase().includes(query) ||
        (s.caption || '').toLowerCase().includes(query) ||
        (s.author || '').toLowerCase().includes(query);
      const matchType =
        typeFilter === 'all' ||
        (typeFilter === 'image' && (s.type || '').startsWith('image/')) ||
        (typeFilter === 'video' && (s.type || '').startsWith('video/')) ||
        (typeFilter === 'audio' && (s.type || '').startsWith('audio/')) ||
        (typeFilter === 'text' && ((s.type || '').startsWith('text/') || (s.type || '').includes('pdf'))) ||
        (typeFilter === 'other' &&
          !(s.type || '').startsWith('image/') &&
          !(s.type || '').startsWith('video/') &&
          !(s.type || '').startsWith('audio/') &&
          !(s.type || '').startsWith('text/') &&
          !(s.type || '').includes('pdf'));
      return matchQ && matchType;
    });
  }, [shares, q, typeFilter]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet lumen index</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a living index of shared files.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-2xl leading-relaxed">
            Browse recent public shares with live search and type filters. Every link ships with a polished Discord embed. Soft size warnings only — no hard limits. Different from the pure file vault. All prior features remain fully intact. Apple-style springs on frosted glass.
          </p>

          <div className="glass rounded-3xl p-5 mb-8 flex flex-col sm:flex-row gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="search name, caption, or author"
              className="flex-1 rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none"
            >
              <option value="all">all types</option>
              <option value="image">images</option>
              <option value="video">video</option>
              <option value="audio">audio</option>
              <option value="text">text / pdf</option>
              <option value="other">other</option>
            </select>
            <button
              onClick={load}
              className="rounded-full bg-white text-black px-5 py-2 text-sm font-medium active:scale-[0.98] transition"
            >
              refresh
            </button>
          </div>

          {err && <p className="text-red-400 text-sm mb-4">{err}</p>}
          {loading && <p className="text-neutral-500 text-sm">indexing shares…</p>}

          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((s, i) => {
              const url = shareUrls(s.id).app;
              const sizeMb = s.size ? (s.size / 1024 / 1024).toFixed(1) : null;
              const large = s.size > 40 * 1024 * 1024;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: Math.min(i * 0.02, 0.4) }}
                  whileHover={{ y: -2 }}
                  className="glass rounded-2xl p-4 block hover:bg-white/[0.06]"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0"
                      style={{ background: s.color || '#0A84FF' }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{s.name || 'untitled'}</p>
                      <p className="text-xs text-neutral-500 truncate mt-0.5">{s.caption || 'shared quietly'}</p>
                      <div className="flex items-center gap-2 mt-2 text-[10px] text-neutral-600">
                        {sizeMb && <span>{sizeMb} MB</span>}
                        {large && <span className="text-amber-300">may feel slow</span>}
                        {s.author && <span>· {s.author}</span>}
                      </div>
                    </div>
                  </div>
                </motion.a>
              );
            })}
          </div>

          {!loading && filtered.length === 0 && (
            <p className="text-neutral-500 text-sm mt-8">no shares match. try another filter or drop something new elsewhere.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
