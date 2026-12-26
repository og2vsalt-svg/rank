import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PulsePage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoverId, setHoverId] = useState<string | null>(null);

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="text-center mb-14"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-3">Pulse</p>
          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-white mb-4">Live arrivals.</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed max-w-xl mx-auto">
            Recent public shares rise quietly. Soft size notes only. Every link ships with a polished Discord embed.
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-24 text-sm">opening…</div>
        ) : shares.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-[36px] p-16 text-center text-neutral-400 border border-white/5"
          >
            Nothing public yet. Drop a file from any desk.
          </motion.div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shares.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.03 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onHoverStart={() => setHoverId(s.id)}
                  onHoverEnd={() => setHoverId(null)}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-[28px] p-6 text-left border border-white/5 hover:border-white/20 transition-all overflow-hidden relative"
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1 opacity-70"
                    style={{ background: s.color || '#0A84FF' }}
                  />
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className="w-12 h-12 rounded-2xl grid place-items-center text-base font-semibold text-white shrink-0"
                      style={{ background: s.color || '#0A84FF' }}
                    >
                      {(s.name || 'F').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium truncate text-white">{s.name || 'Untitled'}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                  </div>
                  {s.caption && (
                    <p className="text-[13px] text-neutral-400 line-clamp-2 leading-relaxed mb-3">{s.caption}</p>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-neutral-600">
                    <span>Discord-ready</span>
                    <motion.span
                      animate={{ opacity: hoverId === s.id ? 1 : 0.5 }}
                      className="text-[#0A84FF]"
                    >
                      open →
                    </motion.span>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
