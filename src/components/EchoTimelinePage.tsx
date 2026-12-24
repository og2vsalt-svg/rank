import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';
import Navbar from './Navbar';

export default function EchoTimelinePage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'image' | 'other'>('all');

  useEffect(() => {
    listPublicShares(48).then(setShares).finally(() => setLoading(false));
  }, []);

  const filtered = shares.filter(s => {
    if (filter === 'all') return true;
    const isImage = s.type?.startsWith('image/');
    return filter === 'image' ? isImage : !isImage;
  });

  const grouped = filtered.reduce((acc, s) => {
    const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'Recent';
    if (!acc[date]) acc[date] = [];
    acc[date].push(s);
    return acc;
  }, {} as Record<string, CloudMeta[]>);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">echo timeline</p>
          <h1 className="text-5xl font-semibold tracking-tight">Shares in quiet sequence.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">
            Recent public shares arranged in a vertical timeline. Staggered Apple-style springs. Every link carries a polished Discord embed. Soft notes only.
          </p>
        </motion.div>

        <div className="flex justify-center gap-2 mb-10">
          {(['all', 'image', 'other'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition ${filter === f ? 'bg-[#0A84FF] text-white' : 'glass text-neutral-300'}`}
            >
              {f === 'all' ? 'All' : f === 'image' ? 'Images' : 'Other'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">echoing…</div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">
            No shares yet. Drop a file in any desk.
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-white/10" />
            <AnimatePresence>
              {Object.entries(grouped).map(([date, items], groupIdx) => (
                <div key={date} className="mb-12">
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: groupIdx * 0.05 }}
                    className="text-xs text-neutral-500 mb-4 ml-14"
                  >
                    {date}
                  </motion.p>
                  <div className="space-y-6">
                    {items.map((s, i) => (
                      <motion.button
                        key={s.id}
                        initial={{ opacity: 0, x: 20, scale: 0.96 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.04 }}
                        onClick={() => navigate('share', s.id)}
                        className="relative ml-14 glass rounded-3xl p-5 text-left border border-white/5 hover:border-white/15 w-full transition"
                      >
                        <div className="absolute -left-8 top-6 w-3 h-3 rounded-full bg-[#0A84FF] border-2 border-[#050506]" />
                        <div className="flex items-center gap-4">
                          <div
                            className="w-12 h-12 rounded-2xl grid place-items-center text-sm font-medium text-white flex-shrink-0"
                            style={{ background: s.color || '#0A84FF' }}
                          >
                            {(s.name || 'F').slice(0, 1).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{s.name || 'Untitled'}</p>
                            <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                            {s.caption && <p className="text-xs text-neutral-400 line-clamp-2 mt-1">{s.caption}</p>}
                          </div>
                        </div>
                        <p className="text-[11px] text-neutral-600 mt-3">Discord-ready · {s.id.slice(0, 8)}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-12 block mx-auto text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
