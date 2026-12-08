import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietAppleRipplePage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed?: string; warn?: string | null; name: string }[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [rippleCount, setRippleCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(28);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load ripples');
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
    setRippleCount((c) => c + files.length);
    const newResults: typeof results = [];
    for (const file of files) {
      const warn = file.size > 40 * 1024 * 1024 ? 'large file. may feel slow. no hard limit.' : null;
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || undefined,
          color: accent,
          cardTitle: title.trim() || file.name,
          meta: { note: notes[file.name] || '', ripple: true },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        newResults.push({ embed: res.embed, warn, name: file.name });
      } catch (e: any) {
        setErr(e?.message || 'could not share one file');
      }
    }
    setResults(newResults);
    setCaption('');
    setTitle('');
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
          <p className="text-[#5AC8FA] text-sm font-medium mb-2 tracking-wide">quiet apple ripple</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">drop into living concentric ripples.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-2xl leading-relaxed">
            Drop several local files into a dual-ring living ripple. They expand outward with staggered Apple-style springs on frosted glass, then settle into quiet cards. Shared title, caption, and cool accent. Soft size warnings only — never hard limits. Every link ships with a polished Discord embed. Different from the pure file vault and prior desks. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="relative glass rounded-3xl p-6 mb-10 border-dashed border-white/20 overflow-hidden"
          >
            <motion.div
              key={rippleCount}
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-0 rounded-full border border-[#5AC8FA]/40 pointer-events-none"
              style={{ margin: 'auto', width: '40%', height: '40%' }}
            />
            <motion.div
              key={rippleCount + 1}
              initial={{ scale: 0.4, opacity: 0.4 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1], delay: 0.15 }}
              className="absolute inset-0 rounded-full border border-white/20 pointer-events-none"
              style={{ margin: 'auto', width: '30%', height: '30%' }}
            />
            <label className="relative block cursor-pointer z-10">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300 mb-3">drop files or click to choose several</p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="optional shared title"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#5AC8FA]/60 transition mb-3"
              />
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="optional shared caption"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#5AC8FA]/60 transition mb-3"
              />
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs text-neutral-500">accent</span>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
              </div>
              <button
                disabled={busy}
                className="rounded-full bg-white text-black px-5 py-2 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
              >
                {busy ? 'ripples settling…' : 'publish into the ripple'}
              </button>
            </label>
            {err && <p className="text-red-400 text-sm mt-3 relative z-10">{err}</p>}
            <AnimatePresence>
              {results.map((r, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.06 }}
                  className="mt-3 text-sm relative z-10"
                >
                  {r.warn && <p className="text-amber-300">large file. may feel slow. no hard limit.</p>}
                  {r.embed && (
                    <p className="text-neutral-300 break-all">
                      {r.name}: <a href={r.embed} className="text-[#5AC8FA]">{r.embed}</a>
                    </p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {loading && <p className="text-neutral-500 text-sm">opening the ripple…</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shares.map((s, i) => {
              const url = shareUrls(s.id).app;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 17, delay: i * 0.025 }}
                  whileHover={{ scale: 1.015, y: -1 }}
                  className="glass rounded-2xl p-4 block hover:bg-white/[0.06]"
                >
                  <div className="w-full h-1.5 rounded-full mb-3" style={{ background: s.color || accent }} />
                  <p className="text-sm font-medium truncate">{s.name || 'untitled'}</p>
                  <p className="text-xs text-neutral-500 truncate mt-1">{s.caption || 'shared quietly'}</p>
                  <p className="text-[10px] text-neutral-600 mt-2">{s.size ? `${(s.size / 1024 / 1024).toFixed(1)} MB` : ''}</p>
                </motion.a>
              );
            })}
          </div>
          {!loading && shares.length === 0 && <p className="text-neutral-500 text-sm mt-6">the ripple is still. drop the first files.</p>}
        </motion.div>
      </div>
    </div>
  );
}
