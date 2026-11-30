import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function SharePage() {
  const { shareId, navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(36).then(setShares).finally(() => setLoading(false));
  }, []);

  if (shareId) {
    return (
      <div className="mesh min-h-screen">
        <Navbar />
        <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="glass rounded-[42px] p-10 text-center border border-white/5"
          >
            <p className="text-[13px] text-[#0A84FF] mb-2">Shared file</p>
            <h1 className="text-3xl font-semibold tracking-tight mb-4 text-white">{shareId}</h1>
            <p className="text-neutral-400 text-sm mb-6">Link ready for Discord embeds and direct access.</p>
            <a
              href={shareUrls(shareId).app}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
            >
              Open share
            </a>
            <button onClick={() => navigate('share')} className="block mx-auto mt-4 text-sm text-neutral-500 hover:text-white">
              Back to recent
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Recent shares</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Quiet arrivals.</h1>
          <p className="text-neutral-400 mt-2">All public shares with polished Discord embeds. Soft notes only.</p>
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening…</div>
        ) : shares.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">
            No shares yet. Drop a file in any desk.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {shares.map((s) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22 }}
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
