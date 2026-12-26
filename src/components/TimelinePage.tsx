import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function TimelinePage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="text-center mb-14"
        >
          <p className="text-[13px] tracking-widest text-[#0A84FF] uppercase mb-3">Timeline</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white leading-none">Quiet arrivals.</h1>
          <p className="text-neutral-400 text-lg mt-4 max-w-md mx-auto leading-relaxed">
            A refined view of public shares. Soft size notes only. Every link ships with polished Discord embeds.
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening timeline…</div>
        ) : shares.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-[36px] p-12 text-center text-neutral-400"
          >
            No public shares yet. Drop a file from the Desk.
          </motion.div>
        ) : (
          <div className="relative">
            <div className="absolute left-[22px] top-0 bottom-0 w-px bg-white/10" />
            <AnimatePresence>
              {shares.map((s, i) => (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, x: -20, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 22, delay: i * 0.03 }}
                  className="relative pl-14 pb-8"
                >
                  <div
                    className="absolute left-[14px] top-1 w-4 h-4 rounded-full border-2 border-white/20"
                    style={{ background: s.color || '#0A84FF' }}
                  />
                  <button
                    onClick={() => navigate('share', s.id)}
                    className="w-full glass rounded-3xl p-5 text-left border border-white/5 hover:border-white/15 transition group"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="w-12 h-12 rounded-2xl grid place-items-center text-sm font-medium text-white shrink-0"
                        style={{ background: s.color || '#0A84FF' }}
                      >
                        {(s.name || 'F').slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-medium text-white truncate group-hover:text-[#0A84FF] transition">{s.name || 'Untitled'}</p>
                        {s.caption && (
                          <p className="text-sm text-neutral-400 mt-1 line-clamp-2 leading-relaxed">{s.caption}</p>
                        )}
                        <p className="text-xs text-neutral-500 mt-2">
                          {(s.size / 1024 / 1024).toFixed(1)} MB · Discord-ready · {s.id.slice(0, 6)}
                        </p>
                      </div>
                    </div>
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
