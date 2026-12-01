import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HarborBoardPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(48).then((rows) => {
      setShares(rows);
      setLoading(false);
    });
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
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Harbor Board</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white">Recent arrivals.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            A quiet board of public shares. Search by name or caption. Soft springs on every card. Discord embeds already on the links.
          </p>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search arrivals…"
            className="w-full max-w-md bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-8 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          {loading ? (
            <p className="text-neutral-500 text-sm">Opening the harbor…</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((s, i) => (
                <motion.button
                  key={s.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20, delay: i * 0.03 }}
                  whileHover={{ y: -4 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-3xl p-5 text-left border border-white/5 apple-card"
                >
                  <p className="text-sm font-medium text-white truncate mb-1">{s.name || 'Untitled'}</p>
                  <p className="text-xs text-neutral-500 line-clamp-2 mb-3">{s.caption || 'No caption'}</p>
                  <div className="flex justify-between text-[11px] text-neutral-600">
                    <span>{(s.size / 1024 / 1024).toFixed(1)} MB</span>
                    <span>{s.author || 'anonymous'}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <p className="text-neutral-500 text-sm mt-8">No arrivals match that search.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
