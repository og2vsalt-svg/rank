import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type MeridianItem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  note: string;
  side: 'left' | 'right';
  error?: string;
};

export default function QuietMeridianDeskPage() {
  const [items, setItems] = useState<MeridianItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while reading. Soft warning only, no hard limit.' : null);
    const next: MeridianItem[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
      side: i % 2 === 0 ? 'left' : 'right',
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(item.file, {
          caption: item.note.trim() || sharedNote.trim() || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietmeridiandesk', sharedNote: sharedNote.trim() || null, itemNote: item.note.trim() || null, side: item.side },
        });
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
            : i
        ));
      } catch (e: any) {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <main className="pt-28 pb-20 px-5">
        <div className="max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="text-3xl font-medium tracking-tight mb-2"
          >
            Quiet Meridian Desk
          </motion.h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg">
            Drop local files. They settle along a quiet vertical meridian, alternating softly left and right with staggered Apple-style springs on frosted glass. Shared caption, per-item notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className="glass rounded-3xl p-10 text-center cursor-pointer mb-8 border border-dashed border-white/10 hover:border-white/20 transition-colors"
          >
            <p className="text-neutral-300">Drop files here or click to choose</p>
            <p className="text-xs text-neutral-500 mt-1">Soft size warnings only</p>
            <input ref={inputRef} type="file" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start">
            <input
              value={sharedNote}
              onChange={(e) => setSharedNote(e.target.value)}
              placeholder="Shared caption for the meridian"
              className="flex-1 bg-black/30 border border-white/5 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/20"
            />
            <div className="flex items-center gap-2">
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0 bg-transparent" />
              <span className="text-xs text-neutral-500">Accent</span>
            </div>
          </div>

          {warn && <p className="text-sm text-amber-300/80 mb-6">{warn}</p>}

          <div className="relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2" />
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: item.side === 'left' ? -40 : 40, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 18, delay: idx * 0.04 }}
                  className={`relative mb-6 flex ${item.side === 'left' ? 'justify-start pr-[52%]' : 'justify-end pl-[52%]'}`}
                >
                  <div className="absolute left-1/2 top-6 w-3 h-3 rounded-full -translate-x-1/2 border-2 border-white/30" style={{ background: accent }} />
                  <div className="glass rounded-2xl p-4 w-full max-w-sm">
                    <div className="flex gap-3">
                      {item.preview ? (
                        <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 shrink-0">file</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.file.name}</p>
                        <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                        <input
                          value={item.note}
                          onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                          placeholder="Quiet note"
                          className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-xs text-white mt-2 focus:outline-none"
                        />
                        {item.link && (
                          <a href={item.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 truncate block mt-1">{item.link}</a>
                        )}
                        {item.error && <p className="text-xs text-red-400 mt-1">{item.error}</p>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {items.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={publish}
              disabled={busy}
              className="mt-8 px-6 py-3 rounded-full bg-white text-black text-sm font-medium disabled:opacity-50"
              style={{ background: accent }}
            >
              {busy ? 'publishing…' : 'publish meridian'}
            </motion.button>
          )}
        </div>
      </main>
    </div>
  );
}
