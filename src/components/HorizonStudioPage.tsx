import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type Dropped = {
  id: string;
  file: File;
  note: string;
  color: string;
  status: 'idle' | 'uploading' | 'done' | 'error';
  embed?: string;
  warn?: string;
  error?: string;
};

const ACCENTS = ['#0A84FF', '#AF52DE', '#FF9F0A', '#30D158', '#FF375F', '#64D2FF', '#FFD60A'];

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function HorizonStudioPage() {
  const [drops, setDrops] = useState<Dropped[]>([]);
  const [dragging, setDragging] = useState(false);
  const [sharedCaption, setSharedCaption] = useState('');
  const [globalWarn, setGlobalWarn] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list || []);
    if (!arr.length) return;
    const big = arr.some((f) => f.size > 40 * 1024 * 1024);
    setGlobalWarn(big ? 'chunky drop — may feel slow while reading. no hard limit.' : '');
    const next: Dropped[] = arr.map((file) => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file,
      note: '',
      color: ACCENTS[Math.floor(Math.random() * ACCENTS.length)],
      status: 'idle' as const,
    }));
    setDrops((prev) => [...next, ...prev]);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const update = (id: string, patch: Partial<Dropped>) => {
    setDrops((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const publishOne = async (d: Dropped) => {
    update(d.id, { status: 'uploading', error: undefined });
    const res = await publishLocalFile(d.file, {
      caption: d.note || sharedCaption || undefined,
      color: d.color,
      cardTitle: d.file.name,
    });
    if (res.ok && res.embed) {
      update(d.id, { status: 'done', embed: res.embed, warn: res.warn || undefined });
      try { await navigator.clipboard.writeText(res.embed); } catch {}
    } else {
      update(d.id, { status: 'error', error: res.error || 'could not publish' });
    }
  };

  const publishAll = async () => {
    for (const d of drops) {
      if (d.status === 'idle' || d.status === 'error') await publishOne(d);
    }
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#0A84FF] uppercase mb-2">horizon studio</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-none">
            Drop. Annotate. Share.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-lg mx-auto leading-relaxed">
            Multi-file studio with quiet notes and living accents. Soft size warnings only. Every link ships with polished Discord embeds.
          </p>
        </motion.div>

        <div
          className={`mb-8 rounded-[32px] border-2 border-dashed p-12 text-center transition cursor-pointer ${
            dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10 hover:border-white/20'
          }`}
          onClick={() => inputRef.current?.click()}
        >
          <p className="text-sm text-neutral-300">Drop files here or click to choose</p>
          <p className="text-xs text-neutral-500 mt-1">no hard limits · soft warnings for large drops</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        {globalWarn && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-amber-300/80 text-center mb-6">
            {globalWarn}
          </motion.p>
        )}

        <div className="glass rounded-3xl p-5 mb-8">
          <label className="text-xs text-neutral-500 block mb-2">shared caption (optional)</label>
          <input
            value={sharedCaption}
            onChange={(e) => setSharedCaption(e.target.value)}
            placeholder="quiet note for all drops…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
          />
        </div>

        <div className="grid gap-4">
          <AnimatePresence>
            {drops.map((d, i) => (
              <motion.div
                key={d.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.03, type: 'spring', stiffness: 200, damping: 24 }}
                className="glass rounded-3xl p-5 border border-white/5"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl shrink-0 grid place-items-center text-xs font-medium text-white"
                    style={{ background: d.color }}
                  >
                    {(d.file.name || 'F').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{d.file.name}</p>
                    <p className="text-xs text-neutral-500">{pretty(d.file.size)}</p>
                    {d.file.size > 40 * 1024 * 1024 && (
                      <p className="text-[11px] text-amber-300/70 mt-0.5">large — may feel slow</p>
                    )}
                    <input
                      value={d.note}
                      onChange={(e) => update(d.id, { note: e.target.value })}
                      placeholder="quiet note…"
                      className="mt-2 w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/30"
                    />
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {ACCENTS.map((c) => (
                        <button
                          key={c}
                          onClick={() => update(d.id, { color: c })}
                          className={`w-5 h-5 rounded-full border-2 ${
                            d.color === c ? 'border-white' : 'border-transparent'
                          }`}
                          style={{ background: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {d.status === 'done' && d.embed ? (
                      <button
                        onClick={() => navigator.clipboard.writeText(d.embed!)}
                        className="text-xs px-3 py-1.5 rounded-full glass text-white"
                      >
                        copied
                      </button>
                    ) : (
                      <button
                        disabled={d.status === 'uploading'}
                        onClick={() => publishOne(d)}
                        className="text-xs px-3 py-1.5 rounded-full bg-[#0A84FF] text-white disabled:opacity-50"
                      >
                        {d.status === 'uploading' ? '…' : 'share'}
                      </button>
                    )}
                    <button
                      onClick={() => setDrops((prev) => prev.filter((x) => x.id !== d.id))}
                      className="text-xs text-neutral-500 hover:text-red-400"
                    >
                      remove
                    </button>
                  </div>
                </div>
                {d.error && <p className="text-xs text-red-400 mt-2">{d.error}</p>}
                {d.embed && <p className="text-[11px] text-neutral-500 mt-2 truncate">Discord-ready · {d.embed}</p>}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {drops.length > 0 && (
          <div className="mt-8 text-center">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={publishAll}
              className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
            >
              share all ready
            </motion.button>
          </div>
        )}

        {!drops.length && (
          <p className="text-center text-neutral-500 text-sm mt-8">drop a file to begin</p>
        )}
      </div>
    </div>
  );
}
