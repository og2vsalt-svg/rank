import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietAppleCanopyPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Array<{ name: string; embed?: string; warn?: string | null }>>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(36);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load canopy');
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
      try {
        const res = await publishLocalFile(file, {
          caption: note.trim() || undefined,
          color: accent,
          cardTitle: title.trim() || file.name,
          meta: { canopy: true },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        newResults.push({ name: file.name, embed: res.embed, warn: res.warn || null });
      } catch (e: any) {
        newResults.push({ name: file.name, warn: e?.message || 'failed' });
      }
    }
    setResults(newResults);
    setTitle('');
    setNote('');
    setBusy(false);
    await load();
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
        >
          <p className="text-[#5AC8FA] text-sm font-medium mb-2 tracking-wide">quiet apple canopy</p>
          <h1 className="text-4xl md:text-5xl font-semibold mb-3 tracking-tight">a living canopy of quiet shares.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-2xl leading-relaxed">
            Drop several local files. They settle into a living canopy of frosted glass leaves with staggered Apple-style springs. Shared title, quiet note, and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass rounded-3xl p-8 mb-10 border-dashed border-white/20"
          >
            <label className="block cursor-pointer">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300 mb-4">drop several files or click to choose</p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="optional shared title"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#5AC8FA]/60 transition mb-3"
              />
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="optional quiet note for the canopy"
                rows={2}
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#5AC8FA]/60 transition mb-3 resize-none"
              />
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs text-neutral-500">accent</span>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
              </div>
              <button
                disabled={busy}
                className="rounded-full bg-[#5AC8FA] text-black px-6 py-2.5 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
              >
                {busy ? 'settling into the canopy…' : 'publish to the canopy'}
              </button>
            </label>
            {err && <p className="text-red-400 text-sm mt-4">{err}</p>}
            <AnimatePresence>
              {results.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 space-y-2"
                >
                  {results.map((r, i) => (
                    <p key={i} className="text-sm text-neutral-300 break-all">
                      {r.name}: {r.embed ? <a href={r.embed} className="text-[#64d2ff]">{r.embed}</a> : 'failed'} {r.warn && <span className="text-amber-300">({r.warn})</span>}
                    </p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {loading && <p className="text-neutral-500 text-sm">feeling the canopy…</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shares.map((s, i) => {
              const url = shareUrls(s.id).app;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.04 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="glass rounded-2xl p-5 block hover:bg-white/[0.06] apple-card"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color || accent }} />
                    <p className="text-sm font-medium truncate flex-1">{s.name || 'untitled'}</p>
                  </div>
                  <p className="text-xs text-neutral-500 line-clamp-2">{s.caption || 'shared quietly in the canopy'}</p>
                  <p className="text-[10px] text-neutral-600 mt-2">{s.size ? `${(s.size / 1024 / 1024).toFixed(1)} MB` : ''}</p>
                </motion.a>
              );
            })}
          </div>
          {!loading && shares.length === 0 && <p className="text-neutral-500 text-sm mt-6">the canopy is empty. drop the first files.</p>}
        </motion.div>
      </div>
    </div>
  );
}
