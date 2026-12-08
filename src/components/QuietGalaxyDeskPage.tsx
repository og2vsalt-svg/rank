import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietGalaxyDeskPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed?: string; warn?: string | null; name: string }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(16);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load galaxy');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onDrop(e: React.DragEvent | React.ChangeEvent<HTMLInputElement>) {
    e.preventDefault();
    const files = 'dataTransfer' in e ? Array.from(e.dataTransfer.files) : Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    setResults([]);
    setErr('');
    const newResults: typeof results = [];
    for (const file of files) {
      const warn = file.size > 40 * 1024 * 1024 ? 'large file. may feel slow. no hard limit.' : null;
      try {
        const res = await publishLocalFile(file, {
          caption: note.trim() || undefined,
          color: accent,
          cardTitle: title.trim() || file.name,
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        newResults.push({ embed: res.embed, warn: res.warn || warn, name: file.name });
      } catch (e: any) {
        setErr(e?.message || 'could not place in galaxy');
      }
    }
    setResults(newResults);
    setNote('');
    await load();
    setBusy(false);
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-[#64D2FF] text-sm font-medium mb-2 tracking-wide">quiet galaxy desk</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">place files into a living orbit.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-2xl leading-relaxed">
            Drop several local files. They settle into soft orbiting positions with staggered Apple-style springs on frosted glass. Shared title, quiet note, and cool accent. Soft size warnings only — never hard limits. Every share link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass rounded-3xl p-6 mb-10 border-dashed border-white/20 relative overflow-hidden"
          >
            <label className="block cursor-pointer">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300 mb-3">drop files or click to choose (multiple)</p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="optional shared title"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#64D2FF]/60 transition mb-3"
              />
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="optional quiet note for the galaxy"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#64D2FF]/60 transition mb-3"
              />
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs text-neutral-500">accent</span>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
              </div>
              <button
                disabled={busy}
                className="rounded-full bg-white text-black px-5 py-2 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
              >
                {busy ? 'orbiting…' : 'place in the galaxy'}
              </button>
            </label>
            {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
            {results.map((r, i) => (
              <div key={i} className="mt-3 text-sm text-neutral-300">
                {r.warn && <p className="text-amber-300 text-xs">{r.warn}</p>}
                {r.embed && <p className="break-all">share <a href={r.embed} className="text-[#64D2FF]">{r.embed}</a> · {r.name}</p>}
              </div>
            ))}
          </div>

          {loading && <p className="text-neutral-500 text-sm">watching the orbits…</p>}
          <div className="relative h-[420px] glass rounded-3xl overflow-hidden mb-8">
            {shares.map((s, i) => {
              const url = shareUrls(s.id).app;
              const angle = (i / Math.max(shares.length, 1)) * Math.PI * 2;
              const radius = 120 + (i % 3) * 30;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  animate={{
                    x: Math.cos(angle + Date.now() / 8000) * radius,
                    y: Math.sin(angle + Date.now() / 8000) * radius,
                  }}
                  transition={{ type: 'spring', stiffness: 40, damping: 20, repeat: Infinity, duration: 20 }}
                  whileHover={{ scale: 1.15 }}
                >
                  <div className="glass rounded-full px-3 py-1.5 text-xs flex items-center gap-2 max-w-[140px]">
                    <span className="w-2 h-2 rounded-full" style={{ background: s.color || accent }} />
                    <span className="truncate">{s.name || 'star'}</span>
                  </div>
                </motion.a>
              );
            })}
            {!loading && shares.length === 0 && (
              <p className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">the galaxy is empty. drop the first stars.</p>
            )}
          </div>

          <div className="space-y-2">
            {shares.slice(0, 8).map((s, i) => {
              const url = shareUrls(s.id).app;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.03 }}
                  className="glass rounded-2xl p-3 flex items-center gap-3 text-sm hover:bg-white/[0.06]"
                >
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color || accent }} />
                  <span className="truncate flex-1">{s.name || 'untitled'}</span>
                  <span className="text-[10px] text-neutral-500">{s.size ? `${(s.size / 1024 / 1024).toFixed(1)} MB` : ''}</span>
                </motion.a>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
