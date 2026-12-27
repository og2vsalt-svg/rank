import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietPrismBoardPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [accent, setAccent] = useState('#64D2FF');

  useEffect(() => {
    let live = true;
    const load = async () => {
      const rows = await listPublicShares(36);
      if (live) {
        setShares(rows);
        setLoading(false);
      }
    };
    load();
    const t = setInterval(load, 12000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, []);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Prism Board</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Living arrivals.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-xl mx-auto">
            A refined board of recent public shares. Soft glows, staggered Apple springs, living accents. No hard limits — only quiet presence. Every link ships with polished Discord embeds.
          </p>
          <div className="flex justify-center items-center gap-3 mt-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Board accent</span>
          </div>
        </motion.div>

        {loading && (
          <div className="text-center text-neutral-500 text-sm py-20">opening the board…</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {shares.map((s, idx) => (
              <motion.button
                key={s.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22, delay: idx * 0.025 }}
                onClick={() => navigate('share', s.id)}
                className="glass rounded-3xl p-5 text-left border border-white/5 hover:border-white/15 transition group"
                style={{ boxShadow: `0 0 40px ${accent}11` }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-2 h-2 rounded-full mt-1.5" style={{ background: s.color || accent }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate group-hover:text-white">{s.cardTitle || s.name || 'untitled'}</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">{s.downloads || 0} arrivals · {(s.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                </div>
                {s.caption && (
                  <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">{s.caption}</p>
                )}
                <p className="text-[11px] text-neutral-600 mt-3 truncate">{s.id}</p>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {!loading && shares.length === 0 && (
          <p className="text-center text-neutral-500 text-sm py-16">No public arrivals yet. Drop something quiet.</p>
        )}
      </div>
    </div>
  );
}
