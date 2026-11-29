import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

function formatBytes(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(1) + ' MB';
}

export default function RecentHarborPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await listPublicShares(36);
        if (!cancelled) {
          setShares(list);
          setLoading(false);
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || 'could not load the harbor');
          setLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const copy = async (id: string) => {
    const url = shareUrls(id).embed;
    await navigator.clipboard.writeText(url);
    setCopied(id);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-14"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">recent harbor</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-5 leading-[1.02]">quiet arrivals.<br />browse what others left.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">A living stream of public shares. Each card carries its Discord-ready link. Soft size warnings only — no hard limits, no boosting. Apple-style springs on frosted glass. Prior desks remain untouched.</p>
        </motion.div>

        {loading && (
          <div className="grid place-items-center py-32">
            <div className="w-12 h-12 rounded-full border-2 border-white/20 border-t-[#0A84FF] animate-spin" />
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-red-400">{error}</p>
        )}

        <AnimatePresence>
          {!loading && shares.length === 0 && !error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-neutral-500">the harbor is quiet for now.</motion.p>
          )}
          {!loading && shares.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {shares.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, type: 'spring', stiffness: 120, damping: 18 }}
                  className="glass rounded-2xl p-5 flex flex-col gap-4 hover:bg-white/[0.03] transition"
                >
                  {s.type?.startsWith('image/') && s.url && (
                    <img src={s.url} alt="" className="w-full h-40 object-cover rounded-xl" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{s.cardTitle || s.name || 'untitled'}</p>
                    {s.caption && <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{s.caption}</p>}
                    <p className="text-xs text-neutral-500 mt-2">{formatBytes(s.size)} · {s.downloads || 0} arrivals</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copy(s.id)}
                      className="flex-1 px-4 py-2 rounded-full text-xs font-medium text-white transition"
                      style={{ background: s.color || '#0A84FF' }}
                    >
                      {copied === s.id ? 'copied' : 'copy link'}
                    </button>
                    <button
                      onClick={() => navigate('share', s.id)}
                      className="px-4 py-2 rounded-full text-xs font-medium bg-white/10 hover:bg-white/15 transition"
                    >
                      view
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-16 text-center">
          <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white transition">← back home</button>
        </div>
      </div>
    </div>
  );
}
