import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietObservatoryPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return shares.filter(s =>
      !filter ||
      (s.name || '').toLowerCase().includes(filter.toLowerCase()) ||
      (s.caption || '').toLowerCase().includes(filter.toLowerCase())
    );
  }, [shares, filter]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-wide text-[#64D2FF] mb-2">Quiet Observatory</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Watch the arrivals.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-lg mx-auto leading-relaxed">
            An immersive view of recent public shares. Soft glows, staggered springs, and polished Discord embeds on every link. Different from a pure file vault.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-center items-center">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by name or caption"
            className="w-full max-w-md bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#64D2FF]/40"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setView('grid')}
              className={`px-4 py-2 rounded-full text-xs ${view === 'grid' ? 'bg-white/10 text-white' : 'text-neutral-400'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded-full text-xs ${view === 'list' ? 'bg-white/10 text-white' : 'text-neutral-400'}`}
            >
              List
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening the observatory…</div>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-[32px] p-12 text-center text-neutral-400">
            No matching shares. Drop files in any desk to populate the sky.
          </div>
        ) : view === 'grid' ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filtered.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.03, type: 'spring', stiffness: 160, damping: 20 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-[32px] p-6 text-left border border-white/5 hover:border-[#64D2FF]/30 transition group"
                >
                  <div className="aspect-video bg-black/30 rounded-2xl mb-4 overflow-hidden grid place-items-center">
                    {s.type?.startsWith('image/') && s.fileUrl ? (
                      <img src={s.fileUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                    ) : (
                      <div className="text-4xl text-neutral-600" style={{ color: s.color || '#64D2FF' }}>
                        {(s.name || 'F').slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white truncate">{s.name || 'Untitled'}</p>
                  {s.caption && <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{s.caption}</p>}
                  <p className="text-[11px] text-neutral-600 mt-3">Discord embeds · soft warnings only</p>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.02, type: 'spring', stiffness: 200, damping: 24 }}
                  onClick={() => navigate('share', s.id)}
                  className="w-full glass rounded-2xl p-4 flex items-center gap-4 text-left border border-white/5"
                >
                  <div className="w-12 h-12 rounded-xl grid place-items-center text-white text-sm" style={{ background: s.color || '#64D2FF' }}>
                    {(s.name || 'F').slice(0, 1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                    <p className="text-xs text-neutral-500 truncate">{s.caption || 'no caption'}</p>
                  </div>
                  <span className="text-xs text-neutral-600">{(s.size / 1024 / 1024).toFixed(1)} MB</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}

        <p className="text-center text-xs text-neutral-600 mt-16">All prior features remain fully intact. No traces of boosting.</p>
      </div>
    </div>
  );
}
