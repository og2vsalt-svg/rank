import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenLibraryPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'image' | 'video' | 'audio' | 'other'>('all');

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return shares.filter((s) => {
      const q = query.toLowerCase();
      const matchesQuery = !q || (s.name || '').toLowerCase().includes(q) || (s.caption || '').toLowerCase().includes(q) || (s.author || '').toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (filter === 'all') return true;
      const mime = s.type || '';
      if (filter === 'image') return mime.startsWith('image/');
      if (filter === 'video') return mime.startsWith('video/');
      if (filter === 'audio') return mime.startsWith('audio/');
      return !mime.startsWith('image/') && !mime.startsWith('video/') && !mime.startsWith('audio/');
    });
  }, [shares, query, filter]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Lumen Library</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Quiet collection.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Browse public shares with soft search and filters. Every link remains Discord-ready. Soft size notes only.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 120, damping: 22 }}
          className="glass rounded-3xl p-4 mb-8 flex flex-col sm:flex-row gap-3 items-center"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search names, notes, authors…"
            className="flex-1 bg-transparent border-0 outline-none text-white placeholder:text-neutral-500 px-3 py-2 text-sm"
          />
          <div className="flex gap-1.5 flex-wrap justify-center">
            {(['all', 'image', 'video', 'audio', 'other'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs transition ${
                  filter === f ? 'bg-[#0A84FF] text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening library…</div>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">
            Nothing matches. Try a different search or drop something new.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 24, delay: Math.min(i * 0.03, 0.3) }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-3xl p-5 text-left border border-white/5 hover:border-white/15 apple-card"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-11 h-11 rounded-2xl grid place-items-center text-sm font-medium text-white shrink-0"
                      style={{ background: s.color || '#0A84FF' }}
                    >
                      {(s.name || 'F').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                      <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB · {s.type?.split('/')[0] || 'file'}</p>
                    </div>
                  </div>
                  {s.caption && <p className="text-xs text-neutral-400 line-clamp-2 mb-2">{s.caption}</p>}
                  <p className="text-[11px] text-neutral-600">Discord-ready · {s.author || 'public'}</p>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
