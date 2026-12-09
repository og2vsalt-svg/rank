import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietAppleStudioPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed?: string; warn?: string | null; name: string }[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(36);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load studio');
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
          caption: caption.trim() || undefined,
          color: accent,
          cardTitle: title.trim() || file.name,
          meta: { studio: true },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        newResults.push({ embed: res.embed, warn, name: file.name });
      } catch (e: any) {
        setErr(e?.message || 'could not share one file');
      }
    }
    setResults(newResults);
    setBusy(false);
    await load();
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet apple studio</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a living studio of quiet cards.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-xl leading-relaxed">
            Drop several local files. They settle into a living studio canvas of frosted glass cards with staggered Apple-style springs. Shared title, caption, and cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass rounded-3xl p-6 mb-10 border-dashed border-white/20"
          >
            <label className="block cursor-pointer">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300 mb-3">drop files or click to choose several</p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="optional shared title"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3"
              />
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="optional shared caption"
                className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3"
              />
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs text-neutral-500">accent</span>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
              </div>
              <button
                disabled={busy}
                className="rounded-full bg-white text-black px-5 py-2 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
              >
                {busy ? 'settling into studio…' : 'publish to the studio'}
              </button>
            </label>
            {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
            {results.map((r, i) => (
              <div key={i} className="mt-3 text-sm">
                {r.warn && <p className="text-amber-300">large file. may feel slow. no hard limit.</p>}
                {r.embed && (
                  <p className="text-neutral-300 break-all">
                    {r.name}: <a href={r.embed} className="text-[#64d2ff]">{r.embed}</a>
                  </p>
                )}
              </div>
            ))}
          </div>

          <div ref={canvasRef} className="relative min-h-[480px] glass rounded-3xl p-6 overflow-hidden">
            {loading && <p className="text-neutral-500 text-sm absolute">opening the studio…</p>}
            {shares.map((s, i) => {
              const url = shareUrls(s.id).app;
              const angle = (i * 37) % 360;
              const radius = 80 + (i % 5) * 40;
              const x = Math.cos((angle * Math.PI) / 180) * radius;
              const y = Math.sin((angle * Math.PI) / 180) * radius;
              return (
                <motion.a
                  key={s.id}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, scale: 0.8, x: 0, y: 0 }}
                  animate={{ opacity: 1, scale: 1, x, y }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.04 }}
                  whileHover={{ scale: 1.05, zIndex: 10 }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 glass rounded-2xl p-4 w-48 block hover:bg-white/[0.08]"
                  style={{ originX: 0.5, originY: 0.5 }}
                >
                  <div className="w-2 h-2 rounded-full mb-2" style={{ background: s.color || accent }} />
                  <p className="text-sm font-medium truncate">{s.name || 'untitled'}</p>
                  <p className="text-xs text-neutral-500 truncate">{s.caption || 'shared quietly'}</p>
                  <p className="text-[10px] text-neutral-600 mt-1">{s.size ? `${(s.size / 1024 / 1024).toFixed(1)} MB` : ''}</p>
                </motion.a>
              );
            })}
            {!loading && shares.length === 0 && <p className="text-neutral-500 text-sm absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">the studio is empty. drop the first files.</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
