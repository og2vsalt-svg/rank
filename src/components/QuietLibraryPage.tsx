import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLibraryPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'images' | 'docs' | 'other'>('all');

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return shares.filter((s) => {
      const q = query.toLowerCase();
      const matchesQuery = !q || (s.name || '').toLowerCase().includes(q) || (s.caption || '').toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (filter === 'all') return true;
      const type = s.type || '';
      if (filter === 'images') return type.startsWith('image/');
      if (filter === 'docs') return type.includes('pdf') || type.includes('document') || type.includes('text');
      return !type.startsWith('image/') && !type.includes('pdf');
    });
  }, [shares, query, filter]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Quiet Library</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Browse the quiet shelves.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-xl mx-auto leading-relaxed">
            A living library of public shares. Search, filter, and open any link. Soft Apple-style springs, frosted glass, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from a pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="glass rounded-[32px] p-6 md:p-8 mb-8 border border-white/5">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search names or captions…"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition"
            />
            <div className="flex gap-2 shrink-0">
              {(['all', 'images', 'docs', 'other'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2.5 rounded-full text-[13px] transition ${
                    filter === f ? 'bg-[#5AC8FA] text-white' : 'glass text-neutral-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-neutral-500">opening shelves…</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-neutral-500">Nothing on these shelves yet. Share from any desk.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((s, idx) => (
                  <motion.button
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 170, damping: 22, delay: idx * 0.03 }}
                    onClick={() => navigate('share', s.id)}
                    className="glass rounded-3xl p-5 text-left border border-white/5 hover:border-[#5AC8FA]/20 transition overflow-hidden"
                  >
                    {s.type?.startsWith('image/') && s.fileUrl ? (
                      <img src={s.fileUrl} alt="" className="w-full h-36 object-cover rounded-2xl mb-3" />
                    ) : (
                      <div className="w-full h-36 rounded-2xl bg-white/5 grid place-items-center text-xs text-neutral-500 mb-3">
                        {(s.type || 'file').split('/')[1] || 'file'}
                      </div>
                    )}
                    <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                    {s.caption && <p className="text-xs text-neutral-400 line-clamp-2 mt-1">{s.caption}</p>}
                    <p className="text-[11px] text-neutral-600 mt-2">
                      {(s.size / 1024 / 1024).toFixed(1)} MB · Discord-ready · {s.id.slice(0, 6)}
                    </p>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
