import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HorizonStatsPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const totalSize = shares.reduce((sum, s) => sum + (s.size || 0), 0);
  const avgSize = shares.length ? totalSize / shares.length : 0;
  const imageCount = shares.filter(s => s.type?.startsWith('image/')).length;
  const recent = shares.slice(0, 8);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Horizon Stats</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Quiet overview.</h1>
          <p className="text-neutral-400 mt-2 text-[15.5px]">A calm look at recent public shares. Soft notes only. Every link ships with polished Discord embeds.</p>
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening…</div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-3 mb-10">
              <div className="glass rounded-3xl p-6 text-center border border-white/5">
                <p className="text-3xl font-semibold text-white">{shares.length}</p>
                <p className="text-sm text-neutral-400 mt-1">Recent shares</p>
              </div>
              <div className="glass rounded-3xl p-6 text-center border border-white/5">
                <p className="text-3xl font-semibold text-white">{(totalSize / 1024 / 1024).toFixed(1)}</p>
                <p className="text-sm text-neutral-400 mt-1">Total MB</p>
              </div>
              <div className="glass rounded-3xl p-6 text-center border border-white/5">
                <p className="text-3xl font-semibold text-white">{imageCount}</p>
                <p className="text-sm text-neutral-400 mt-1">Images</p>
              </div>
            </div>

            <div className="glass rounded-[36px] p-6 border border-white/5">
              <p className="text-sm text-neutral-400 mb-4">Latest arrivals</p>
              <div className="space-y-3">
                {recent.map((s) => (
                  <motion.button
                    key={s.id}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => navigate('share', s.id)}
                    className="w-full text-left flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition"
                  >
                    <div
                      className="w-10 h-10 rounded-2xl grid place-items-center text-xs font-medium text-white shrink-0"
                      style={{ background: s.color || '#0A84FF' }}
                    >
                      {(s.name || 'F').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                      <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB · Discord-ready</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
