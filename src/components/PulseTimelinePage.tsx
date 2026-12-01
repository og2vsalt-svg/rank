import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PulseTimelinePage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = shares.filter(
    (s) =>
      !query ||
      (s.name || '').toLowerCase().includes(query.toLowerCase()) ||
      (s.caption || '').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">pulse timeline</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Quiet arrivals, in order.</h1>
          <p className="text-neutral-400 mt-2 text-sm leading-relaxed">
            Recent public shares as a living timeline. Hover springs. Every link carries polished Discord embeds. Soft notes only.
          </p>
        </motion.div>

        <motion.input
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name or caption"
          className="w-full mb-8 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
        />

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening timeline…</div>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">
            {query ? 'No matches.' : 'Nothing here yet. Drop a file from any desk.'}
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[19px] top-0 bottom-0 w-px bg-white/10" />
            <AnimatePresence>
              {filtered.map((s, i) => (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.03 }}
                  className="relative pl-12 pb-8"
                >
                  <div
                    className="absolute left-3 top-2 w-3.5 h-3.5 rounded-full border-2 border-black/40"
                    style={{ background: s.color || '#0A84FF' }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    onClick={() => navigate('share', s.id)}
                    className="glass rounded-3xl p-5 text-left border border-white/5 w-full hover:border-white/15"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-9 h-9 rounded-2xl grid place-items-center text-xs font-medium text-white shrink-0"
                        style={{ background: s.color || '#0A84FF' }}
                      >
                        {(s.name || 'F').slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                        <p className="text-xs text-neutral-500">
                          {(s.size / 1024 / 1024).toFixed(1)} MB
                          {s.author ? ` · ${s.author}` : ''}
                        </p>
                      </div>
                    </div>
                    {s.caption && (
                      <p className="text-xs text-neutral-400 line-clamp-2 mt-1">{s.caption}</p>
                    )}
                    <p className="text-[11px] text-neutral-600 mt-3">
                      Discord-ready · {s.id.slice(0, 8)}
                    </p>
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
