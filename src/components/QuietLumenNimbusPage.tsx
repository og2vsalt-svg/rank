import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Item = { file: File; note: string; preview?: string };

export default function QuietLumenNimbusPage() {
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
      return { file, note: '', preview };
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
        const caption = it.note.trim() || title.trim() || 'nimbus drop';
        const res = await publishLocalFile(it.file, {
          caption,
          cardTitle: title.trim() || it.file.name,
          color: accent,
          meta: { desk: 'quietlumennimbus', accent, sharedTitle: title.trim() || null },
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
          <p className="text-[13px] tracking-widest text-[#64D2FF] uppercase mb-2">Quiet Lumen Nimbus</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Soft nimbus clouds of drops.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files. They float into gentle nimbus clouds of frosted glass with soft Apple-style springs. Shared title, per-file notes, cool accent. Soft size warnings only. Every link ships with a polished Discord embed. All prior desks remain fully intact.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-8 relative overflow-hidden"
        >
          <motion.div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: accent }}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.2, 0.4, 0.2],
              y: [0, -10, 0]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="grid md:grid-cols-2 gap-4 mb-6 relative z-10">
            <div>
              <label className="text-xs text-neutral-400 mb-1.5 block">Shared title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nimbus of the day"
                className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm placeholder:text-neutral-500 focus:outline-none focus:border-white/20"
              />
            </div>
            <div>
              <label className="text-xs text-neutral-400 mb-1.5 block">Accent</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
                />
                <span className="text-xs text-neutral-500 font-mono">{accent}</span>
              </div>
            </div>
          </div>

          <label
            className="block cursor-pointer rounded-3xl border border-dashed border-white/15 hover:border-white/30 bg-white/[0.02] p-10 text-center transition mb-6 relative z-10"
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
              {items.length ? `${items.length} file${items.length > 1 ? 's' : ''} floating in the nimbus` : 'Drop or click to add files'}
            </p>
            <p className="text-xs text-neutral-500 mt-1">Images show live previews. Soft warnings only.</p>
          </label>

          <AnimatePresence>
            {items.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3 mb-6 relative z-10"
              >
                {items.map((it, i) => (
                  <motion.div
                    key={it.file.name + i}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 18 }}
                    className="flex items-center gap-4 p-3 rounded-2xl bg-white/[0.03] border border-white/5"
                  >
                    {it.preview ? (
                      <img src={it.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl grid place-items-center text-xs font-medium text-white" style={{ background: accent }}>
                        {(it.file.name || 'F').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{it.file.name}</p>
                      <p className="text-xs text-neutral-500">{(it.file.size / 1024 / 1024).toFixed(1)} MB</p>
                      <input
                        value={it.note}
                        onChange={(e) => setNote(i, e.target.value)}
                        placeholder="Quiet note for this file"
                        className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs placeholder:text-neutral-600 focus:outline-none"
                      />
                    </div>
                    <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white px-2">
                      remove
                    </button>
                  </motion.div>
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
            className="w-full py-3.5 rounded-full text-white text-sm font-medium disabled:opacity-50 relative z-10"
            style={{ background: accent }}
          >
            {busy ? 'Floating into the nimbus…' : 'Publish to nimbus'}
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
