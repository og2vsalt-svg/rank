import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Item = { file: File; note: string; preview?: string; petal: number };

export default function QuietLumenBloomPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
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
      const petal = (items.length + idx) % 8;
      return { file, note: '', preview, petal };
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
        const caption = it.note.trim() || title.trim() || 'bloom drop';
        const res = await publishLocalFile(it.file, {
          caption,
          cardTitle: title.trim() || it.file.name,
          color: accent,
          meta: { desk: 'quietlumenbloom', accent, sharedTitle: title.trim() || null },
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

  const petalPositions = [
    { x: 50, y: 20 },
    { x: 75, y: 30 },
    { x: 80, y: 55 },
    { x: 65, y: 75 },
    { x: 35, y: 75 },
    { x: 20, y: 55 },
    { x: 25, y: 30 },
    { x: 50, y: 40 },
  ];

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
          <p className="text-[13px] tracking-widest text-[#FF9F0A] uppercase mb-2">Quiet Lumen Bloom</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Soft blooms of drops.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files. They open into a living bloom of frosted glass petals that gently unfurl with soft Apple-style springs. Shared title at the heart, per-file quiet notes, warm accent. Soft size warnings only. Every link ships with a polished Discord embed. All prior desks remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-8 relative overflow-hidden min-h-[520px]"
        >
          <motion.div
            className="absolute inset-0 pointer-events-none opacity-15"
            style={{ background: `radial-gradient(circle at center, ${accent}44, transparent 70%)` }}
            animate={{
              scale: [1, 1.08, 1],
              opacity: [0.12, 0.22, 0.12],
            }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="relative z-10 text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Bloom title"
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
            <div className="absolute inset-0 grid place-items-center">
              <div className="w-28 h-28 rounded-full glass grid place-items-center text-xs text-neutral-400 text-center px-2 z-10">
                {title || 'heart'}
              </div>
            </div>
            <AnimatePresence>
              {items.map((it, i) => {
                const pos = petalPositions[it.petal % petalPositions.length];
                return (
                  <motion.div
                    key={it.file.name + i}
                    layout
                    initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.4, rotate: 20 }}
                    transition={{ type: 'spring', stiffness: 110, damping: 16, delay: i * 0.05 }}
                    className="absolute w-20 h-20 -translate-x-1/2 -translate-y-1/2 rounded-3xl overflow-hidden border border-white/10 glass"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  >
                    {it.preview ? (
                      <img src={it.preview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-[11px] font-medium text-white" style={{ background: accent }}>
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
              {items.length ? `${items.length} file${items.length > 1 ? 's' : ''} in bloom` : 'Drop or click to add files to the bloom'}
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
            {busy ? 'Unfurling bloom…' : 'Publish bloom'}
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
