import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietArchivePage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'images' | 'docs'>('all');

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = shares.filter((s) => {
    const matchesQuery = !query || (s.name || '').toLowerCase().includes(query.toLowerCase()) || (s.caption || '').toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'images' && s.type?.startsWith('image/')) || (filter === 'docs' && !s.type?.startsWith('image/') && !s.type?.startsWith('video/'));
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7]">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">quiet archive</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">browse the quiet arrivals.</h1>
          <p className="text-neutral-400 text-lg max-w-md mx-auto">Recent public shares from the vault. Soft size warnings only. Every link ships with polished Discord embeds.</p>
        </motion.div>

        <div className="mb-8 flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search names or notes…"
            className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/50"
          />
          <div className="flex gap-2">
            {(['all', 'images', 'docs'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-xs capitalize ${filter === f ? 'bg-[#0A84FF] text-white' : 'glass text-neutral-400'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening archive…</div>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">Nothing matches. Drop something in any desk.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filtered.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: i * 0.03, type: 'spring', stiffness: 180, damping: 22 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-3xl p-5 text-left border border-white/5 hover:border-white/15 transition"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-2xl grid place-items-center text-xs font-medium text-white"
                      style={{ background: s.color || '#0A84FF' }}
                    >
                      {(s.name || 'F').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                      <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                  </div>
                  {s.caption && <p className="text-xs text-neutral-400 line-clamp-2">{s.caption}</p>}
                  <p className="text-[11px] text-neutral-600 mt-2">Discord-ready · {s.id.slice(0, 8)}</p>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
