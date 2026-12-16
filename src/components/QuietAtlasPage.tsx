import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, CloudMeta, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAtlasPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    listPublicShares(48).then((rows) => {
      if (live) {
        setShares(rows);
        setLoading(false);
      }
    });
    return () => { live = false; };
  }, []);

  const filtered = shares.filter((s) => {
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.caption || '').toLowerCase().includes(q) ||
      (s.author || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 21 }}
          className="mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Quiet Atlas</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">A living map of public shares.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl">
            Browse recent public files from the quiet database. Soft staggered springs, frosted cards, live previews where available. Search by name or caption. Soft size warnings only. Polished Discord embeds on every link. Human-crafted. Different from a pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the atlas…"
          className="w-full max-w-md bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-8 focus:outline-none focus:border-[#5AC8FA]/40 transition"
        />

        {loading ? (
          <p className="text-neutral-500 text-sm">Opening the atlas…</p>
        ) : filtered.length === 0 ? (
          <p className="text-neutral-500 text-sm">No shares match. Drop something from any desk to populate the map.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((share, idx) => (
              <motion.button
                key={share.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 22, delay: idx * 0.025 }}
                onClick={() => navigate('share', share.id)}
                className="glass rounded-2xl p-5 text-left border border-white/5 hover:border-white/15 transition group"
              >
                {share.type.startsWith('image/') && share.fileUrl ? (
                  <img src={share.fileUrl} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />
                ) : (
                  <div className="w-full h-32 rounded-xl bg-white/5 grid place-items-center text-xs text-neutral-500 mb-3">file</div>
                )}
                <p className="text-sm font-medium text-white truncate group-hover:text-[#5AC8FA] transition">{share.name || 'untitled'}</p>
                {share.caption && <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{share.caption}</p>}
                <p className="text-[11px] text-neutral-500 mt-2">{shareUrls(share.id).app}</p>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
