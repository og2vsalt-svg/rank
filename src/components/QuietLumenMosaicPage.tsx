import { useState, useEffect } from 'react';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { supabaseConfig } from '../lib/supabase';

type Recent = { id: string; name: string; caption: string | null; created_at: string };

type Item = { id: string; file: File; caption: string; preview?: string };

export default function QuietLumenMosaicPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const [recent, setRecent] = useState<Recent[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${supabaseConfig.url}/rest/v1/public_shares?is_public=eq.true&select=id,name,caption,created_at&order=created_at.desc&limit=8`,
          {
            headers: {
              apikey: supabaseConfig.anonKey,
              Authorization: `Bearer ${supabaseConfig.anonKey}`,
            },
          },
        );
        if (res.ok) {
          const rows = await res.json();
          setRecent(Array.isArray(rows) ? rows : []);
        }
      } catch {}
    })();
  }, []);

  const onFiles = (list: FileList | null) => {
    const arr = list ? Array.from(list) : [];
    const newItems = arr.map((file) => {
      const id = Math.random().toString(36).slice(2);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      return { id, file, caption: '', preview };
    });
    setItems((prev) => [...prev, ...newItems]);
    const big = arr.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(
      big
        ? 'one or more large files. the browser may feel slow while sending. no hard limit — only a gentle warning.'
        : '',
    );
  };

  const updateCaption = (id: string, v: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, caption: v } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((i) => i.id !== id);
    });
  };

  const publish = async () => {
    if (!items.length) {
      setErr('add at least one file');
      return;
    }
    setBusy(true);
    setErr('');
    setLinks([]);
    const newLinks: string[] = [];
    try {
      for (const item of items) {
        const fileCaption = item.caption.trim() || note.trim() || 'quiet lumen mosaic';
        const res = await publishLocalFile(item.file, {
          caption: fileCaption,
          cardTitle: item.file.name,
          color: accent,
          meta: { desk: 'quietlumenmosaic', accent, dedication: note.trim() || null, fileCaption },
        });
        if (!res.ok || !res.id) {
          setErr(res.error || 'publish failed for ' + item.file.name);
          return;
        }
        if (res.warn) setWarn(res.warn);
        const urls = shareUrls(res.id);
        newLinks.push(urls.app);
      }
      setLinks(newLinks);
      try {
        await navigator.clipboard.writeText(newLinks.join('\n'));
      } catch {}
    } catch (e: any) {
      setErr(e?.message || 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12 relative overflow-hidden"
        >
          <motion.div
            className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: accent }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.25, 0.4, 0.25] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          <p className="text-sm mb-2 tracking-wide" style={{ color: accent }}>
            quiet lumen mosaic
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold mb-3 tracking-tight">settle into a living mosaic.</h1>
          <p className="text-neutral-400 text-sm mb-8 leading-relaxed max-w-2xl">
            Drop local files. They settle into a free-form mosaic of frosted glass cards with soft Apple-style springs. Drag to rearrange. Shared note, per-card captions, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div className="flex items-center gap-3 mb-5">
            <label className="text-xs text-neutral-400">accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-xl border border-white/10 bg-transparent cursor-pointer"
            />
            <span className="text-xs text-neutral-500 font-mono">{accent}</span>
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="optional shared note that travels with the mosaic"
            rows={2}
            className="w-full mb-5 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm placeholder:text-neutral-500 focus:outline-none transition resize-none"
          />

          <label
            className="block cursor-pointer rounded-2xl border border-dashed border-white/15 hover:border-white/30 p-10 text-center transition mb-6"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFiles(e.dataTransfer.files);
            }}
          >
            <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            <p className="text-sm text-neutral-300">
              {items.length
                ? `${items.length} file${items.length > 1 ? 's' : ''} in the mosaic`
                : 'drop or click to add files'}
            </p>
          </label>

          <AnimatePresence>
            {items.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-6">
                <Reorder.Group axis="y" values={items} onReorder={setItems} className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {items.map((item, idx) => (
                    <Reorder.Item key={item.id} value={item} className="glass rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, rotate: (idx % 5 - 2) * 1.5 }}
                        animate={{ opacity: 1, scale: 1, rotate: (idx % 5 - 2) * 1.5 }}
                        transition={{ type: 'spring', stiffness: 120, damping: 14, delay: idx * 0.05 }}
                        className="relative"
                      >
                        {item.preview ? (
                          <img src={item.preview} alt="" className="w-full h-32 object-cover" />
                        ) : (
                          <div className="w-full h-32 bg-white/5 grid place-items-center text-xs text-neutral-500">
                            {item.file.type.split('/')[0] || 'file'}
                          </div>
                        )}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/40 text-white text-xs grid place-items-center hover:bg-black/60"
                        >
                          ×
                        </button>
                        <div className="p-3">
                          <p className="text-xs truncate">{item.file.name}</p>
                          <p className="text-[10px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                          <input
                            value={item.caption}
                            onChange={(e) => updateCaption(item.id, e.target.value)}
                            placeholder="quiet caption"
                            className="mt-2 w-full px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs"
                            onPointerDown={(e) => e.stopPropagation()}
                          />
                        </div>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </motion.div>
            )}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300/80 mb-3">{warn}</p>}
          {err && <p className="text-xs text-red-400 mb-3">{err}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full py-3.5 rounded-full text-black text-sm font-medium disabled:opacity-50 transition"
            style={{ background: accent }}
          >
            {busy ? 'publishing…' : 'publish mosaic'}
          </motion.button>

          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 text-xs text-neutral-400 space-y-1"
            >
              <p>copied share links (Discord embeds ready):</p>
              {links.map((l, i) => (
                <p key={i} className="break-all">
                  {l}
                </p>
              ))}
            </motion.div>
          )}
        </motion.div>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 80 }}
            className="mt-4"
          >
            <h2 className="text-sm text-neutral-400 mb-4 tracking-wide">recent public shares</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {recent.map((r) => (
                <a
                  key={r.id}
                  href={`/s/${r.id}`}
                  className="glass rounded-2xl p-4 block hover:scale-[1.03] transition-transform"
                >
                  <p className="text-sm font-medium truncate">{r.name}</p>
                  {r.caption && (
                    <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{r.caption}</p>
                  )}
                  <p className="text-[10px] text-neutral-600 mt-2">
                    {new Date(r.created_at).toLocaleDateString()}
                  </p>
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
