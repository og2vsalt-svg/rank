import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

type Dropped = {
  file: File;
  note: string;
  preview?: string;
};

export default function PulseDropPage() {
  const [drops, setDrops] = useState<Dropped[]>([]);
  const [shared, setShared] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    const big = arr.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drops — may feel slow while reading. no hard limit.' : '');
    const next: Dropped[] = [];
    for (const file of arr) {
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      next.push({ file, note: '', preview });
    }
    setDrops((prev) => [...next, ...prev]);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const updateNote = (i: number, note: string) => {
    setDrops((prev) => prev.map((d, idx) => (idx === i ? { ...d, note } : d)));
  };

  const remove = (i: number) => {
    setDrops((prev) => {
      const hit = prev[i];
      if (hit?.preview) URL.revokeObjectURL(hit.preview);
      return prev.filter((_, idx) => idx !== i);
    });
  };

  const publishAll = async () => {
    if (!drops.length) return;
    setBusy(true);
    const results: { id: string; name: string; embed: string }[] = [];
    for (const d of drops) {
      const res = await publishLocalFile(d.file, {
        caption: d.note || undefined,
        cardTitle: d.file.name,
        color: '#0A84FF',
      });
      if (res.ok && res.id) {
        const urls = shareUrls(res.id);
        results.push({ id: res.id, name: d.file.name, embed: urls.embed });
      }
    }
    setShared(results);
    setDrops([]);
    setBusy(false);
  };

  const copyAll = async () => {
    const text = shared.map((s) => s.embed).join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">pulse drop</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">Drop into a living grid.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">
            Multi-file drops with quiet notes. Publish each as its own polished share. Soft size warnings only. Every link ships with a Discord embed. Apple-style springs on frosted glass.
          </p>

          <div
            className={`mb-8 rounded-3xl border-2 border-dashed p-12 text-center transition cursor-pointer ${
              dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10 hover:border-white/20'
            }`}
            onClick={() => inputRef.current?.click()}
          >
            <p className="text-sm text-neutral-300">Drop files here or click to choose</p>
            <p className="text-xs text-neutral-500 mt-1">Images show live previews. Notes stay with each share.</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            <AnimatePresence>
              {drops.map((d, i) => (
                <motion.div
                  key={d.file.name + i}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                  className="glass rounded-2xl overflow-hidden"
                >
                  {d.preview ? (
                    <img src={d.preview} alt="" className="w-full h-32 object-cover" />
                  ) : (
                    <div className="w-full h-32 bg-white/5 grid place-items-center text-[10px] text-neutral-500">
                      {d.file.type.split('/')[0] || 'file'}
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-xs font-medium text-white truncate">{d.file.name}</p>
                    <p className="text-[10px] text-neutral-500">{pretty(d.file.size)}</p>
                    <input
                      value={d.note}
                      onChange={(e) => updateNote(i, e.target.value)}
                      placeholder="quiet note"
                      className="mt-2 w-full bg-black/20 border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/40"
                    />
                    <button onClick={() => remove(i)} className="mt-2 text-[10px] text-neutral-500 hover:text-red-400">
                      remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {drops.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={publishAll}
              className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'publishing…' : `publish ${drops.length} share${drops.length === 1 ? '' : 's'}`}
            </motion.button>
          )}

          {shared.length > 0 && (
            <div className="mt-12">
              <p className="text-sm text-white mb-4">published</p>
              <div className="grid gap-2 mb-4">
                {shared.map((s) => (
                  <div key={s.id} className="glass rounded-2xl p-3 flex items-center justify-between text-xs">
                    <span className="truncate text-white">{s.name}</span>
                    <a href={s.embed} className="text-[#0A84FF] hover:underline" target="_blank" rel="noreferrer">
                      open
                    </a>
                  </div>
                ))}
              </div>
              <button onClick={copyAll} className="text-xs px-4 py-2 glass rounded-full text-white">
                copy all links
              </button>
            </div>
          )}

          <p className="mt-16 text-center text-xs text-neutral-600">soft warnings only · discord embeds on every link · all prior features stay</p>
        </motion.div>
      </div>
    </div>
  );
}
