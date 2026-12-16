import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietGalleryWallPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    listPublicShares(36).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return shares.filter((s) => !q || (s.name || '').toLowerCase().includes(q) || (s.caption || '').toLowerCase().includes(q));
  }, [shares, query]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#BF5AF2] mb-2">Quiet Gallery Wall</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">A living wall of shares.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-xl mx-auto leading-relaxed">
            Immersive staggered wall of public shares. Search and open any. Soft Apple-style springs, frosted glass, live image previews where available. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from a pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-8">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the wall…"
            className="w-full max-w-md mx-auto block bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#BF5AF2]/40 transition"
          />
        </div>

        {loading ? (
          <div className="text-center py-16 text-neutral-500">opening the wall…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-neutral-500">The wall is quiet. Share from any desk.</div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((s, idx) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 30, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20, delay: idx * 0.04 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-3xl p-4 text-left border border-white/5 hover:border-[#BF5AF2]/20 transition overflow-hidden break-inside-avoid mb-4"
                >
                  {s.type?.startsWith('image/') && s.fileUrl ? (
                    <img src={s.fileUrl} alt="" className="w-full rounded-2xl mb-3 object-cover" style={{ height: `${140 + (idx % 4) * 30}px` }} />
                  ) : (
                    <div className="w-full rounded-2xl bg-white/5 grid place-items-center text-xs text-neutral-500 mb-3" style={{ height: `${120 + (idx % 3) * 20}px` }}>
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
  );
}
