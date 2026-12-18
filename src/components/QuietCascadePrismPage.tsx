import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Item = { file: File; note: string; preview?: string; id: string; cascade: number; delay: number };

export default function QuietCascadePrismPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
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
    const next: Item[] = Array.from(list).map((file, i) => {
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      return {
        file,
        note: '',
        preview,
        id: Math.random().toString(36).slice(2, 10),
        cascade: Math.random() * 40 - 20,
        delay: i * 0.15,
      };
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
          meta: { desk: 'quietcascadeprism', accent, sharedTitle: title.trim() || null },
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
          <p className="text-[13px] tracking-widest text-[#BF5AF2] uppercase mb-2">Quiet Cascade Prism</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Light cascades quietly.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files. They refract into cascading prism panels that gently fall and layer with soft Apple-style springs on frosted glass. Shared prism title, per-panel notes, live image previews, violet accent. Soft size warnings only. Every link ships with a polished Discord embed. All prior desks remain fully intact. No traces of boosting.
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
              placeholder="Prism title"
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
              {items.length ? `${items.length} file${items.length > 1 ? 's' : ''} cascading` : 'Drop or click to set files cascading'}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Images show live previews. Soft warnings only.</p>
          </label>

          <div className="relative min-h-[320px] mb-8 overflow-hidden">
            <AnimatePresence>
              {items.map((it, idx) => (
                <motion.div
                  key={it.id}
                  layout
                  initial={{ opacity: 0, y: -60, rotateX: 12, scale: 0.92 }}
                  animate={{
                    opacity: 1,
                    y: [0, 12 + it.cascade * 0.3, 0],
                    rotateX: [0, 4, 0],
                    scale: 1,
                  }}
                  exit={{ opacity: 0, y: 40, scale: 0.9 }}
                  transition={{
                    y: { duration: 3.2 + (idx % 4) * 0.4, repeat: Infinity, ease: 'easeInOut', delay: it.delay },
                    rotateX: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: it.delay * 0.5 },
                    opacity: { type: 'spring', stiffness: 110, damping: 16, delay: it.delay },
                    scale: { type: 'spring', stiffness: 150, damping: 18, delay: it.delay },
                  }}
                  className="glass rounded-2xl p-4 flex gap-4 items-start border border-white/5 relative group mb-3"
                  style={{
                    marginLeft: `${(idx % 5) * 8}%`,
                    width: 'min(92%, 420px)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {it.preview ? (
                    <img src={it.preview} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-xl grid place-items-center text-sm font-medium text-white flex-shrink-0"
                      style={{ background: accent + '33' }}
                    >
                      {(it.file.name || 'F').slice(0, 3).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{it.file.name}</p>
                    <input
                      value={it.note}
                      onChange={(e) => setNote(it.id, e.target.value)}
                      placeholder="Quiet note"
                      className="mt-2 w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/20"
                    />
                  </div>
                  <button
                    onClick={() => remove(it.id)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/40 text-xs text-white grid place-items-center opacity-0 group-hover:opacity-100 transition"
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
            {busy ? 'Cascading…' : 'Publish cascade'}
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
