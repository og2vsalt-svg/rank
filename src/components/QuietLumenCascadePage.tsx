import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietLumenCascadePage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed?: string; warn?: string | null; name: string }[]>([]);
  const [cascade, setCascade] = useState<{ id: string; name: string; size: number; y: number }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(36);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load the cascade');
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
    const newCascade: typeof cascade = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const warn = file.size > 40 * 1024 * 1024 ? 'large file. may feel slow. no hard limit.' : null;
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || undefined,
          color: accent,
          cardTitle: file.name,
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        newResults.push({ embed: res.embed, warn: res.warn || warn, name: file.name });
        newCascade.push({ id: res.id || '', name: file.name, size: file.size, y: i * 12 });
      } catch (e: any) {
        setErr(e?.message || 'could not share one of the files');
      }
    }
    setResults(newResults);
    setCascade((prev) => [...newCascade, ...prev].slice(0, 16));
    setCaption('');
    await load();
    setBusy(false);
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet lumen cascade</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a living cascade of quiet shares.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-2xl leading-relaxed">
            Drop several local files into the cascade. They settle in staggered Apple-style springs on frosted glass, each a quiet lumen. Shared caption and cool accent. Soft size warnings only — never hard limits. Every link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass rounded-[32px] p-8 mb-10 border-dashed border-white/20 relative overflow-hidden"
          >
            <label className="block cursor-pointer text-center">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300 mb-4">drop files or click to choose several</p>
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="optional shared caption for the cascade"
                className="w-full max-w-md mx-auto rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-4 block"
              />
              <div className="flex items-center justify-center gap-3 mb-4">
                <span className="text-xs text-neutral-500">accent</span>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
              </div>
              <button
                disabled={busy}
                className="rounded-full bg-white text-black px-6 py-2.5 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
              >
                {busy ? 'settling into the cascade…' : 'publish to the cascade'}
              </button>
            </label>
            {err && <p className="text-red-400 text-sm mt-4 text-center">{err}</p>}
            <AnimatePresence>
              {results.map((r, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 text-center"
                >
                  {r.warn && <p className="text-amber-300 text-sm">{r.warn}</p>}
                  {r.embed && (
                    <p className="text-sm text-neutral-300 break-all">
                      {r.name}: <a href={r.embed} className="text-[#64d2ff]">{r.embed}</a>
                    </p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="relative min-h-[320px] mb-10 flex flex-col items-center gap-3">
            <AnimatePresence>
              {cascade.map((c, i) => (
                <motion.div
                  key={c.id || c.name + i}
                  initial={{ opacity: 0, y: -40, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 16, delay: i * 0.06 }}
                  className="glass rounded-2xl px-5 py-3 shadow-xl flex items-center gap-3 w-full max-w-sm"
                  style={{ marginLeft: `${(i % 3) * 8}px` }}
                >
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: accent }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{c.name}</p>
                    <p className="text-[10px] text-neutral-500">{(c.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {loading && <p className="text-neutral-500 text-sm">drawing the cascade…</p>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shares.map((s, i) => {
              const url = shareUrls(s.id).app;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.02 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="glass rounded-2xl p-4 block hover:bg-white/[0.06]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color || accent }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{s.name || 'untitled'}</p>
                      <p className="text-xs text-neutral-500 truncate">{s.caption || 'shared quietly'}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-neutral-600 mt-2">{s.size ? `${(s.size / 1024 / 1024).toFixed(1)} MB` : ''}</p>
                </motion.a>
              );
            })}
          </div>
          {!loading && shares.length === 0 && <p className="text-neutral-500 text-sm mt-6">the cascade is still. drop the first files.</p>}
        </motion.div>
      </div>
    </div>
  );
}
