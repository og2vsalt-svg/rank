import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type CanvasItem = {
  file: File;
  preview?: string;
  id: string;
  x: number;
  y: number;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  note: string;
  error?: string;
};

export default function QuietCanvasPage() {
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — uploads may feel slower. No hard limits.' : null);
    const next: CanvasItem[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      x: 40 + (i % 4) * 180,
      y: 40 + Math.floor(i / 4) * 160,
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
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
          meta: { desk: 'quietcanvas', sharedNote: sharedNote.trim() || null, itemNote: item.note.trim() || null },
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
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-10 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Canvas</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Arrange files on a quiet board.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-6">
            Drop local files onto a freeform canvas. Drag them, add per-item notes, share a caption. Soft size warnings only — never hard limits. Every share link ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-8 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the canvas</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared caption for all"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4">{warn}</p>}

          <div ref={boardRef} className="relative bg-black/40 rounded-3xl min-h-[480px] border border-white/8 overflow-hidden">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  drag
                  dragMomentum={false}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  style={{ left: item.x, top: item.y, position: 'absolute' }}
                  className="glass rounded-2xl p-3 w-40 cursor-grab active:cursor-grabbing"
                  onDragEnd={(_, info) => {
                    setItems((p) => p.map((i) => i.id === item.id ? { ...i, x: Math.max(8, i.x + info.offset.x), y: Math.max(8, i.y + info.offset.y) } : i));
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-full h-24 object-cover rounded-xl mb-2" />
                  ) : (
                    <div className="w-full h-24 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-2">file</div>
                  )}
                  <p className="text-xs font-medium truncate">{item.file.name}</p>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                    placeholder="note"
                    className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[11px] text-white mt-1 focus:outline-none"
                  />
                  <p className="text-[10px] text-neutral-500 mt-1">{item.status}</p>
                  {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="text-[10px] text-blue-400 truncate block">link</a>}
                  <button
                    onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white/10 text-[10px] grid place-items-center hover:bg-white/20"
                  >×</button>
                </motion.div>
              ))}
            </AnimatePresence>
            {items.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm pointer-events-none">
                Files will appear here to arrange
              </div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : items.length ? `Publish ${items.length} arranged file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
