import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietAppleHavenPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Array<{ embed?: string; warn?: string | null; name: string }>>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(36);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load haven');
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
          caption: caption.trim() || undefined,
          color: accent,
          cardTitle: file.name,
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        newResults.push({ embed: res.embed, warn: res.warn || null, name: file.name });
      } catch (e: any) {
        setErr(e?.message || 'could not share one file');
      }
    }
    setResults(newResults);
    setCaption('');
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
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet apple haven</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a living haven of floating cards.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-2xl leading-relaxed">
            Drop several local files. They settle into a quiet haven of frosted glass cards with staggered Apple-style springs. Shared title, caption, and cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass rounded-3xl p-8 mb-10 border-dashed border-white/20"
          >
            <label className="block cursor-pointer text-center">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300 mb-4">drop several files or click to choose</p>
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="optional shared caption"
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
                {busy ? 'settling into haven…' : 'publish to the haven'}
              </button>
            </label>
            {err && <p className="text-red-400 text-sm mt-4 text-center">{err}</p>}
            {results.some(r => r.warn) && <p className="text-amber-300 text-sm mt-4 text-center">large file(s). may feel slow. no hard limit.</p>}
            {results.length > 0 && (
              <div className="mt-4 space-y-1 text-center">
                {results.map((r, i) => (
                  <p key={i} className="text-sm text-neutral-300 break-all">
                    {r.name}: <a href={r.embed} className="text-[#64d2ff]">{r.embed}</a>
                  </p>
                ))}
              </div>
            )}
          </div>

          {loading && <p className="text-neutral-500 text-sm text-center">gathering the haven…</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shares.map((s, i) => {
              const url = shareUrls(s.id).app;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.04 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="glass rounded-3xl p-5 block hover:bg-white/[0.05]"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color || accent }} />
                    <p className="text-sm font-medium truncate flex-1">{s.name || 'untitled'}</p>
                  </div>
                  <p className="text-xs text-neutral-500 line-clamp-2">{s.caption || 'shared quietly in the haven'}</p>
                  {s.size > 0 && <p className="text-[10px] text-neutral-600 mt-2">{(s.size / 1024 / 1024).toFixed(1)} MB</p>}
                </motion.a>
              );
            })}
          </div>
          {!loading && shares.length === 0 && <p className="text-neutral-500 text-sm mt-8 text-center">the haven is empty. drop the first files.</p>}
        </motion.div>
      </div>
    </div>
  );
}
