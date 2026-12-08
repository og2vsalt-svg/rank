import { useState, useEffect, useCallback } from 'react';
import { motion, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietGlassShelfPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [shelf, setShelf] = useState<{ file: File; note: string; id: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed?: string; warn?: string | null }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(20);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load shelf');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function onDrop(e: React.DragEvent | React.ChangeEvent<HTMLInputElement>) {
    e.preventDefault();
    const files = 'dataTransfer' in e ? Array.from(e.dataTransfer.files) : Array.from(e.target.files || []);
    if (!files.length) return;
    const newItems = files.map((file) => ({
      file,
      note: '',
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    }));
    setShelf((prev) => [...prev, ...newItems]);
  }

  async function publishShelf() {
    if (!shelf.length) return;
    setBusy(true);
    setResults([]);
    setErr('');
    const outs: { embed?: string; warn?: string | null }[] = [];
    for (const item of shelf) {
      if (item.file.size > 40 * 1024 * 1024) {
        // soft warning only
      }
      try {
        const res = await publishLocalFile(item.file, {
          caption: [title, caption, item.note].filter(Boolean).join(' · ') || undefined,
          color: accent,
          cardTitle: item.file.name,
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        outs.push({ embed: res.embed, warn: res.warn || null });
      } catch (e: any) {
        setErr(e?.message || 'could not share one item');
      }
    }
    setResults(outs);
    setShelf([]);
    setTitle('');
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
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet glass shelf</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a living glass shelf.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-xl leading-relaxed">
            Drop several local files. They settle on a reorderable frosted glass shelf with staggered Apple-style springs. Shared title, caption, and cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass rounded-3xl p-6 mb-8 border-dashed border-white/20"
          >
            <label className="block cursor-pointer mb-4">
              <input type="file" multiple className="hidden" onChange={onDrop} />
              <p className="text-sm text-neutral-300">drop files or click to add to the shelf</p>
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="shared title"
              className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3"
            />
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="shared caption"
              className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3"
            />
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs text-neutral-500">accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
            </div>

            {shelf.length > 0 && (
              <Reorder.Group axis="y" values={shelf} onReorder={setShelf} className="space-y-2 mb-4">
                {shelf.map((item) => (
                  <Reorder.Item key={item.id} value={item} className="glass rounded-2xl p-3 flex items-center gap-3 cursor-grab active:cursor-grabbing">
                    <div className="w-2 h-8 rounded-full" style={{ background: accent }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                      <input
                        value={item.note}
                        onChange={(e) => setShelf((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                        placeholder="quiet note for this file"
                        className="mt-1 w-full rounded-xl bg-black/20 border border-white/5 px-3 py-1 text-xs outline-none"
                      />
                    </div>
                    <button onClick={() => setShelf((prev) => prev.filter((p) => p.id !== item.id))} className="text-xs text-neutral-500 hover:text-white">remove</button>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            )}

            <button
              disabled={busy || !shelf.length}
              onClick={publishShelf}
              className="rounded-full bg-white text-black px-5 py-2 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
            >
              {busy ? 'settling on the shelf…' : 'publish the shelf'}
            </button>
            {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
            {results.some((r) => r.warn) && <p className="text-amber-300 text-sm mt-3">large file(s). may feel slow. no hard limit.</p>}
            {results.map((r, i) => r.embed && (
              <p key={i} className="text-sm text-neutral-300 mt-2 break-all">
                share <a href={r.embed} className="text-[#64d2ff]">{r.embed}</a>
              </p>
            ))}
          </div>

          {loading && <p className="text-neutral-500 text-sm">arranging recent shelves…</p>}
          <div className="grid gap-3 sm:grid-cols-2">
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
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.04 }}
                  whileHover={{ y: -2 }}
                  className="glass rounded-2xl p-4 block hover:bg-white/[0.06]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-10 rounded-full" style={{ background: s.color || accent }} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{s.name || 'untitled'}</p>
                      <p className="text-xs text-neutral-500 truncate">{s.caption || 'shared quietly'}</p>
                    </div>
                  </div>
                </motion.a>
              );
            })}
          </div>
          {!loading && shares.length === 0 && <p className="text-neutral-500 text-sm mt-6">the shelf is empty. drop the first files.</p>}
        </motion.div>
      </div>
    </div>
  );
}
