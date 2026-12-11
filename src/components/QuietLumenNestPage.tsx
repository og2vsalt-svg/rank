import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type Item = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  x: number;
  y: number;
};

export default function QuietLumenNestPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const nestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (noteRef.current) {
      noteRef.current.style.height = 'auto';
      noteRef.current.style.height = Math.min(noteRef.current.scrollHeight, 140) + 'px';
    }
  }, [note]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — uploads may feel slower. No hard limits.' : null);
    const next: Item[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      x: 40 + (i % 4) * 180 + Math.random() * 40,
      y: 40 + Math.floor(i / 4) * 140 + Math.random() * 30,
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
          caption: note.trim() || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietlumennest', sharedNote: note.trim() || null },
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
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Nest</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Drop files into a living nest.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            They settle into a free-form nest of frosted glass cards you can gently drag. Shared note, cool accent, soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-white/20'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-white/20')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-white/20');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files here</p>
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
            ref={noteRef}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional shared note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div
            ref={nestRef}
            className="relative min-h-[420px] rounded-3xl bg-black/20 border border-white/8 mb-8 overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(10,132,255,0.08), transparent 50%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.03), transparent 40%)' }}
          >
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  drag
                  dragConstraints={nestRef}
                  dragElastic={0.15}
                  dragMomentum={false}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1, x: item.x, y: item.y }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                  onDragEnd={(_, info) => {
                    setItems((p) => p.map((i) => i.id === item.id ? { ...i, x: i.x + info.offset.x, y: i.y + info.offset.y } : i));
                  }}
                  className="absolute glass rounded-2xl p-3.5 w-[168px] cursor-grab active:cursor-grabbing select-none"
                  style={{ left: 0, top: 0 }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-full h-20 rounded-xl object-cover mb-2" />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-2">file</div>
                  )}
                  <p className="text-[12.5px] font-medium truncate">{item.file.name}</p>
                  <p className="text-[11px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer" className="text-[11px] text-blue-400 truncate block mt-1" onClick={(e) => e.stopPropagation()}>{item.link.replace(/^https?:\/\//, '')}</a>
                  )}
                  {item.error && <p className="text-[11px] text-red-400 mt-1">{item.error}</p>}
                  <button
                    onClick={(e) => { e.stopPropagation(); setItems((p) => p.filter((i) => i.id !== item.id)); }}
                    className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white bg-black/40 rounded-full w-5 h-5 grid place-items-center"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {items.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
                the nest is empty — drop files to begin
              </div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : items.length ? `Publish ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
