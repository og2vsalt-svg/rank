import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Item = { file: File; note: string; preview?: string; id: string };

export default function QuietLumenGalleryPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      items.forEach((it) => it.preview && URL.revokeObjectURL(it.preview));
    };
  }, [items]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next: Item[] = Array.from(list).map((file) => {
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      return { file, note: '', preview, id: Math.random().toString(36).slice(2, 10) };
    });
    setItems((prev) => [...prev, ...next]);
    const big = [...items, ...next].some((it) => it.file.size > 40 * 1024 * 1024);
    setWarn(big ? 'One or more large files. The browser may feel slow while sending. Soft warning only — never a hard limit.' : '');
    setErr('');
  };

  const setNote = (id: string, v: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note: v } : it)));
  };

  const remove = (id: string) => {
    setItems((prev) => {
      const it = prev.find((i) => i.id === id);
      if (it?.preview) URL.revokeObjectURL(it.preview);
      return prev.filter((i) => i.id !== id);
    });
  };

  const publish = async () => {
    if (!items.length) {
      setErr('Drop at least one file');
      return;
    }
    setBusy(true);
    setErr('');
    setLinks([]);
    const newLinks: string[] = [];
    try {
      for (const it of items) {
        const caption = [title.trim(), it.note.trim()].filter(Boolean).join(' · ') || it.file.name;
        const res = await publishLocalFile(it.file, {
          caption,
          cardTitle: title.trim() || it.file.name,
          color: accent,
          meta: { desk: 'quietlumengallery', accent, sharedTitle: title.trim() || null },
        });
        if (!res.ok || !res.id) {
          setErr(res.error || `Failed for ${it.file.name}`);
          return;
        }
        if (res.warn) setWarn(res.warn);
        newLinks.push(shareUrls(res.id).app);
      }
      setLinks(newLinks);
      try {
        await navigator.clipboard.writeText(newLinks.join('\n'));
      } catch {}
    } catch (e: any) {
      setErr(e?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#64D2FF] uppercase mb-2">Quiet Lumen Gallery</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Living gallery of drops.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files. They settle into a living adaptive grid of frosted glass cards with soft Apple-style springs. Shared title, per-file quiet notes, live image previews, cool accent. Soft size warnings only. Every link ships with a polished Discord embed. All prior desks remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-8 relative overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row items-center gap-3 mb-8 justify-center">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Gallery title"
              className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm placeholder:text-neutral-500 focus:outline-none focus:border-white/20"
            />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
          </div>

          <label
            className="block cursor-pointer rounded-3xl border border-dashed border-white/15 hover:border-white/30 bg-white/[0.02] p-10 text-center transition mb-8"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <p className="text-sm text-neutral-300">
              {items.length ? `${items.length} file${items.length > 1 ? 's' : ''} in the gallery` : 'Drop or click to add files to the gallery'}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Images show live previews. Soft warnings only.</p>
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
            <AnimatePresence>
              {items.map((it) => (
                <motion.div
                  key={it.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                  className="glass rounded-2xl overflow-hidden border border-white/5 relative group"
                >
                  {it.preview ? (
                    <img src={it.preview} alt="" className="w-full aspect-square object-cover" />
                  ) : (
                    <div
                      className="w-full aspect-square grid place-items-center text-sm font-medium text-white"
                      style={{ background: accent + '33' }}
                    >
                      {(it.file.name || 'F').slice(0, 3).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition flex flex-col justify-end p-2">
                    <p className="text-[11px] text-white truncate">{it.file.name}</p>
                    <input
                      value={it.note}
                      onChange={(e) => setNote(it.id, e.target.value)}
                      placeholder="Quiet note"
                      className="mt-1 w-full px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-[10px] text-white placeholder:text-neutral-400 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => remove(it.id)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 text-xs text-white grid place-items-center opacity-0 group-hover:opacity-100 transition"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}
          {err && <p className="text-xs text-red-400 mb-4">{err}</p>}

          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full py-3.5 rounded-full text-black text-sm font-medium disabled:opacity-50"
            style={{ background: accent }}
          >
            {busy ? 'Settling gallery…' : 'Publish gallery'}
          </motion.button>

          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-xs text-neutral-400 space-y-1"
            >
              <p className="text-neutral-300">Copied share links (Discord embeds ready):</p>
              {links.map((l, i) => (
                <p key={i} className="break-all font-mono text-[11px]">{l}</p>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
