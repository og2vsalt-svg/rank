import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function HorizonAtlasPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(40).then((rows) => {
      setShares(rows);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return shares;
    return shares.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.caption?.toLowerCase().includes(q) ||
        s.author?.toLowerCase().includes(q),
    );
  }, [shares, query]);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">horizon atlas</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Shares along the horizon</h1>
          <p className="text-neutral-400 mt-2 text-sm">Quiet visual map of recent public shares. Apple-style springs on hover. Discord embeds on every link.</p>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, caption, or author"
          className="w-full max-w-md mx-auto block glass rounded-full px-5 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        {loading ? (
          <p className="text-center text-neutral-500 text-sm">loading atlas…</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-neutral-500 text-sm">no matches</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filtered.map((s, i) => (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 140, damping: 20, delay: Math.min(i * 0.02, 0.35) }}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('share', s.id)}
                className="glass rounded-3xl p-4 text-left space-y-2"
              >
                <div
                  className="aspect-square rounded-2xl flex items-end p-3 bg-white/5"
                  style={s.color ? { background: `linear-gradient(145deg, ${s.color}22, transparent)` } : undefined}
                >
                  <span className="text-[10px] text-neutral-500 uppercase tracking-wide truncate">
                    {s.type?.split('/')[0] || 'file'}
                  </span>
                </div>
                <p className="text-sm text-white font-medium truncate">{s.name || 'untitled'}</p>
                {s.caption && <p className="text-xs text-neutral-500 line-clamp-2">{s.caption}</p>}
                <p className="text-[11px] text-neutral-600">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
