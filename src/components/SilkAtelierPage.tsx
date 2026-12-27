import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Dropped = {
  id: string;
  file: File;
  note: string;
  preview?: string;
  shared?: string;
  busy?: boolean;
};

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function SilkAtelierPage() {
  const [drops, setDrops] = useState<Dropped[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [dragging, setDragging] = useState(false);
  const [warn, setWarn] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback(async (list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    const big = arr.some(f => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drop — may feel slow while reading. no hard limit.' : '');
    const next: Dropped[] = [];
    for (const file of arr) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      next.push({ id, file, note: '', preview });
    }
    setDrops(prev => [...next, ...prev]);
  }, []);

  const shareOne = async (item: Dropped) => {
    setDrops(prev => prev.map(d => d.id === item.id ? { ...d, busy: true } : d));
    const res = await publishLocalFile(item.file, {
      caption: item.note || title || item.file.name,
      color: accent,
      cardTitle: title || item.file.name,
      meta: { desk: 'silkatelier', note: item.note },
    });
    if (res.ok && res.id) {
      const url = shareUrls(res.id).embed;
      try { await navigator.clipboard.writeText(url); } catch {}
      setDrops(prev => prev.map(d => d.id === item.id ? { ...d, shared: url, busy: false } : d));
    } else {
      setDrops(prev => prev.map(d => d.id === item.id ? { ...d, busy: false } : d));
    }
  };

  const shareAll = async () => {
    for (const item of drops.filter(d => !d.shared)) {
      await shareOne(item);
    }
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); onFiles(e.dataTransfer.files); }}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-6 md:p-10 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background: accent + '18' }} />
          <div className="relative">
            <p className="text-[13px] font-medium tracking-wide mb-1" style={{ color: accent }}>Silk Atelier</p>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-2">Refined drops.</h1>
            <p className="text-neutral-400 text-[15px] max-w-xl leading-relaxed mb-6">
              Central file hosting. Drop local files. Add a shared title and per-item notes. Publish any or all as polished Discord-ready links. Soft size warnings only — never hard limits.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Shared title (optional)"
                className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/20"
              />
              <input
                type="color"
                value={accent}
                onChange={e => setAccent(e.target.value)}
                className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
              />
            </div>

            <div
              className={`mb-8 rounded-3xl border-2 border-dashed p-10 text-center transition cursor-pointer ${
                dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10 hover:border-white/20'
              }`}
              onClick={() => inputRef.current?.click()}
            >
              <p className="text-sm text-neutral-300">Drop files here or click to choose</p>
              <p className="text-xs text-neutral-500 mt-1">Images preview instantly · soft warnings for large drops</p>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={e => e.target.files && onFiles(e.target.files)}
              />
            </div>

            {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

            <div className="grid gap-3">
              <AnimatePresence>
                {drops.map((d, i) => (
                  <motion.div
                    key={d.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ delay: i * 0.03, type: 'spring', stiffness: 180, damping: 24 }}
                    className="glass rounded-2xl p-4 flex items-center gap-4"
                  >
                    {d.preview ? (
                      <img src={d.preview} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 shrink-0">
                        {d.file.type.split('/')[0] || 'file'}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{d.file.name}</p>
                      <p className="text-xs text-neutral-500">{pretty(d.file.size)}</p>
                      <input
                        value={d.note}
                        onChange={e => setDrops(prev => prev.map(x => x.id === d.id ? { ...x, note: e.target.value } : x))}
                        placeholder="Per-item note"
                        className="mt-1 w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {d.shared ? (
                        <button
                          onClick={() => navigator.clipboard.writeText(d.shared!)}
                          className="text-xs px-3 py-1.5 rounded-full bg-white/10 text-white"
                        >
                          Copy
                        </button>
                      ) : (
                        <button
                          disabled={d.busy}
                          onClick={() => shareOne(d)}
                          className="text-xs px-3 py-1.5 rounded-full text-white disabled:opacity-50"
                          style={{ background: accent }}
                        >
                          {d.busy ? '…' : 'Share'}
                        </button>
                      )}
                      <button
                        onClick={() => setDrops(prev => prev.filter(x => x.id !== d.id))}
                        className="text-xs text-neutral-500 hover:text-red-400"
                      >
                        ×
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {drops.length > 1 && drops.some(d => !d.shared) && (
              <div className="mt-6 text-center">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={shareAll}
                  className="px-6 py-2.5 rounded-full text-white text-sm font-medium"
                  style={{ background: accent }}
                >
                  Share all remaining
                </motion.button>
              </div>
            )}

            {!drops.length && (
              <p className="text-center py-8 text-neutral-500 text-sm">Nothing yet. Drop a file to begin.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
