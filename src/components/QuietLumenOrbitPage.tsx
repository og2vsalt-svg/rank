import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Item = { file: File; note: string; preview?: string; angle: number };

export default function QuietLumenOrbitPage() {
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
    const next: Item[] = Array.from(list).map((file, idx) => {
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      const angle = ((items.length + idx) / Math.max(items.length + list.length, 1)) * 360;
      return { file, note: '', preview, angle };
    });
    setItems((prev) => [...prev, ...next]);
    const big = [...items, ...next].some((it) => it.file.size > 40 * 1024 * 1024);
    setWarn(big ? 'One or more large files. The browser may feel slow while sending. Soft warning only — never a hard limit.' : '');
    setErr('');
  };

  const setNote = (i: number, v: string) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[i] = { ...copy[i], note: v };
      return copy;
    });
  };

  const remove = (i: number) => {
    setItems((prev) => {
      const it = prev[i];
      if (it.preview) URL.revokeObjectURL(it.preview);
      return prev.filter((_, j) => j !== i);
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
        const caption = it.note.trim() || title.trim() || 'orbit drop';
        const res = await publishLocalFile(it.file, {
          caption,
          cardTitle: title.trim() || it.file.name,
          color: accent,
          meta: { desk: 'quietlumenorbit', accent, sharedTitle: title.trim() || null },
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
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#5AC8FA] uppercase mb-2">Quiet Lumen Orbit</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Gentle orbits of drops.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files. They settle into a living orbit of frosted glass cards that gently rotate with soft Apple-style springs. Shared title at the center, per-file quiet notes, cool accent. Soft size warnings only. Every link ships with a polished Discord embed. All prior desks remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-8 relative overflow-hidden min-h-[480px]"
        >
          <motion.div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{ background: `radial-gradient(circle at center, ${accent}33, transparent 70%)` }}
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.15, 0.25, 0.15],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="relative z-10 text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Orbit title"
                className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm placeholder:text-neutral-500 focus:outline-none focus:border-white/20 text-center"
              />
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-10 h-10 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
              />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md aspect-square mb-8">
            <motion.div
              className="absolute inset-0 rounded-full border border-white/10"
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            />
            <div className="absolute inset-0 grid place-items-center">
              <div className="w-24 h-24 rounded-full glass grid place-items-center text-xs text-neutral-400 text-center px-2">
                {title || 'center'}
              </div>
            </div>
            <AnimatePresence>
              {items.map((it, i) => {
                const rad = (it.angle * Math.PI) / 180;
                const r = 38;
                const x = 50 + r * Math.cos(rad);
                const y = 50 + r * Math.sin(rad);
                return (
                  <motion.div
                    key={it.file.name + i}
                    layout
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.04 }}
                    className="absolute w-16 h-16 -translate-x-1/2 -translate-y-1/2 rounded-2xl overflow-hidden border border-white/10 glass"
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    {it.preview ? (
                      <img src={it.preview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-[10px] font-medium text-white" style={{ background: accent }}>
                        {(it.file.name || 'F').slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <button
                      onClick={() => remove(i)}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-black/60 text-[10px] text-white grid place-items-center"
                    >
                      ×
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <label
            className="block cursor-pointer rounded-3xl border border-dashed border-white/15 hover:border-white/30 bg-white/[0.02] p-8 text-center transition mb-6 relative z-10"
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
              {items.length ? `${items.length} file${items.length > 1 ? 's' : ''} in orbit` : 'Drop or click to add files to the orbit'}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Images show live previews. Soft warnings only.</p>
          </label>

          <AnimatePresence>
            {items.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2 mb-6 relative z-10 max-h-48 overflow-y-auto"
              >
                {items.map((it, i) => (
                  <div key={i} className="flex items-center gap-3 text-xs">
                    <span className="truncate flex-1 text-neutral-300">{it.file.name}</span>
                    <input
                      value={it.note}
                      onChange={(e) => setNote(i, e.target.value)}
                      placeholder="Quiet note"
                      className="flex-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 placeholder:text-neutral-600 focus:outline-none"
                    />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300/80 mb-4 relative z-10">{warn}</p>}
          {err && <p className="text-xs text-red-400 mb-4 relative z-10">{err}</p>}

          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full py-3.5 rounded-full text-black text-sm font-medium disabled:opacity-50 relative z-10"
            style={{ background: accent }}
          >
            {busy ? 'Settling into orbit…' : 'Publish orbit'}
          </motion.button>

          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-xs text-neutral-400 space-y-1 relative z-10"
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
