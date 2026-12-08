import { useState, useEffect, useCallback } from 'react';
import { motion, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';

export default function QuietAppleCascadePage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ embed?: string; warn?: string | null } | null>(null);
  const [items, setItems] = useState<{ id: string; file: File; note: string }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listPublicShares(20);
      setShares(list);
      setErr('');
    } catch (e: any) {
      setErr(e?.message || 'could not load cascade');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function addFiles(files: FileList | File[]) {
    const next = Array.from(files).map((file) => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file,
      note: '',
    }));
    setItems((prev) => [...prev, ...next]);
  }

  async function publishAll() {
    if (!items.length) return;
    setBusy(true);
    setResult(null);
    setErr('');
    const embeds: string[] = [];
    let warn: string | null = null;
    try {
      for (const item of items) {
        if (item.file.size > 40 * 1024 * 1024) warn = 'large file. may feel slow. no hard limit.';
        const res = await publishLocalFile(item.file, {
          caption: item.note.trim() || caption.trim() || undefined,
          color: accent,
          cardTitle: title.trim() || item.file.name,
          meta: { cascade: true, sharedTitle: title.trim() || null },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        if (res.embed) embeds.push(res.embed);
        if (res.warn) warn = res.warn;
      }
      setResult({ embed: embeds[0], warn });
      setItems([]);
      setTitle('');
      setCaption('');
      await load();
    } catch (e: any) {
      setErr(e?.message || 'could not share');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet apple cascade</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a living cascade of prisms.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-xl leading-relaxed">
            Drop local files into a living Apple-style cascade. They settle as floating prisms with staggered springs on frosted glass. Per-file quiet notes, shared title and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
            className="glass rounded-3xl p-6 mb-6 border-dashed border-white/20"
          >
            <label className="block cursor-pointer mb-4">
              <input type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
              <p className="text-sm text-neutral-300">drop files or click to choose several</p>
            </label>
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
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs text-neutral-500">accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
            </div>

            {items.length > 0 && (
              <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-2 mb-4">
                {items.map((item) => (
                  <Reorder.Item key={item.id} value={item} className="glass rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-2 h-8 rounded-full" style={{ background: accent }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{item.file.name}</p>
                      <input
                        value={item.note}
                        onChange={(e) => setItems((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                        placeholder="quiet note for this prism"
                        className="w-full mt-1 bg-transparent text-xs text-neutral-400 outline-none"
                      />
                    </div>
                    <button onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))} className="text-xs text-neutral-500 hover:text-white">remove</button>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            )}

            <button
              disabled={busy || !items.length}
              onClick={publishAll}
              className="rounded-full bg-white text-black px-5 py-2 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
            >
              {busy ? 'settling prisms…' : 'publish cascade'}
            </button>
            {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
            {result?.warn && <p className="text-amber-300 text-sm mt-3">large file. may feel slow. no hard limit.</p>}
            {result?.embed && (
              <p className="text-sm text-neutral-300 mt-3 break-all">
                share link <a href={result.embed} className="text-[#64d2ff]">{result.embed}</a>
              </p>
            )}
          </div>

          {loading && <p className="text-neutral-500 text-sm">feeling the cascade…</p>}
          <div className="space-y-3">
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
                  whileHover={{ scale: 1.015, y: -2 }}
                  className="glass rounded-2xl p-4 flex items-center gap-4 block hover:bg-white/[0.06]"
                >
                  <motion.div
                    animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 4 + (i % 4) * 0.3, ease: 'easeInOut' }}
                    className="w-4 h-4 rounded-sm flex-shrink-0"
                    style={{ background: s.color || accent, boxShadow: `0 0 12px ${s.color || accent}40` }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{s.name || 'untitled prism'}</p>
                    <p className="text-xs text-neutral-500 truncate">{s.caption || 'shared quietly'}</p>
                  </div>
                  <p className="text-[10px] text-neutral-600 flex-shrink-0">{s.size ? `${(s.size / 1024 / 1024).toFixed(1)} MB` : ''}</p>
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
