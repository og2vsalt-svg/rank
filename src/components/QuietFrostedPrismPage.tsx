import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Item = { file: File; note: string; preview?: string; id: string; tilt: number; delay: number };

export default function QuietFrostedPrismPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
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
        tilt: ((i % 7) - 3) * 1.8,
        delay: i * 0.11,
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
          meta: { desk: 'quietfrostedprism', accent, sharedTitle: title.trim() || null },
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
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 19 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#5AC8FA] uppercase mb-2">Quiet Frosted Prism</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Light refracts quietly.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files. They settle as soft frosted prism panels that gently tilt and stack with staggered Apple-style springs on frosted glass. Shared prism title, per-panel notes, live image previews, cool silver-violet accent. Soft size warnings only. Every link ships with a polished Discord embed. All prior desks remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 96, damping: 21 }}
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
              {items.length ? `${items.length} file${items.length > 1 ? 's' : ''} refracting` : 'Drop or click to settle files as frosted prisms'}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Images show live previews. Soft warnings only.</p>
          </label>

          <div className="relative min-h-[380px] mb-8 overflow-hidden flex flex-wrap justify-center items-center gap-6">
            <AnimatePresence>
              {items.map((it) => (
                <motion.div
                  key={it.id}
                  layout
                  initial={{ opacity: 0, y: 40, rotate: it.tilt - 8, scale: 0.75 }}
                  animate={{
                    opacity: 0.92,
                    scale: 1,
                    y: 0,
                    rotate: it.tilt,
                  }}
                  exit={{ opacity: 0, scale: 0.85, y: -20 }}
                  transition={{
                    type: 'spring',
                    stiffness: 120,
                    damping: 16,
                    delay: it.delay,
                  }}
                  className="glass rounded-2xl p-4 flex flex-col items-center gap-2 border border-white/12 relative group w-36"
                  style={{
                    background: `linear-gradient(145deg, ${accent}22, transparent 60%)`,
                    boxShadow: `0 8px 28px ${accent}33, inset 0 1px 0 rgba(255,255,255,0.08)`,
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  {it.preview ? (
                    <img src={it.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-xl grid place-items-center text-xs font-medium text-white"
                      style={{ background: accent + '66' }}
                    >
                      {(it.file.name || 'P').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <p className="text-[10px] text-white truncate w-full text-center font-medium">{it.file.name}</p>
                  <input
                    value={it.note}
                    onChange={(e) => setNote(it.id, e.target.value)}
                    placeholder="prism note"
                    className="w-full px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[9px] text-white placeholder:text-neutral-500 focus:outline-none"
                  />
                  <button
                    onClick={() => remove(it.id)}
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-black/40 text-xs text-white grid place-items-center opacity-0 group-hover:opacity-100 transition"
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
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full py-3.5 rounded-full text-black text-sm font-medium disabled:opacity-50"
            style={{ background: accent }}
          >
            {busy ? 'Refracting…' : 'Publish prism'}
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
