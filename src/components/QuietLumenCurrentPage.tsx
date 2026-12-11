import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type CurrentCard = {
  id: string;
  file: File;
  preview?: string;
  note: string;
  x: number;
  y: number;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function QuietLumenCurrentPage() {
  const [cards, setCards] = useState<CurrentCard[]>([]);
  const [title, setTitle] = useState('Quiet Current');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 60_000_000 ? 'Large files may feel slower in the current. No hard limits.' : null);
    const next: CurrentCard[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      note: '',
      x: 48 + (i % 5) * 160 + Math.random() * 28,
      y: 80 + Math.floor(i / 5) * 150 + Math.random() * 24,
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setCards((p) => [...p, ...next]);
  }, []);

  const publishAll = async () => {
    if (!cards.length || busy) return;
    setBusy(true);
    for (const card of cards) {
      if (card.status === 'done') continue;
      setCards((p) => p.map((c) => c.id === card.id ? { ...c, status: 'uploading' } : c));
      try {
        const caption = [title.trim(), card.note.trim()].filter(Boolean).join(' · ') || card.file.name;
        const res = await publishLocalFile(card.file, {
          caption,
          color: accent,
          cardTitle: card.file.name,
          meta: { desk: 'quietlumencurrent', currentTitle: title.trim() },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setCards((p) => p.map((c) =>
          c.id === card.id
            ? { ...c, status: res.ok ? 'done' : 'error', link, error: res.error }
            : c
        ));
      } catch (e: any) {
        setCards((p) => p.map((c) => c.id === card.id ? { ...c, status: 'error', error: e.message } : c));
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
          transition={{ type: 'spring', stiffness: 88, damping: 21 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden mb-8"
        >
          <div className="absolute -top-28 -right-12 w-72 h-72 bg-[#5AC8FA]/9 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Current</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Files in a quiet current.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-6">
            Drop local files. They settle into a living current of frosted glass cards you can gently drag with soft Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Current title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition"
            />
            <div className="flex items-center gap-3">
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
              <span className="text-[13px] text-neutral-500">Accent</span>
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/15"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the current</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy || !cards.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Sending into the current…' : cards.length ? `Publish ${cards.length} file${cards.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>

        <div className="relative min-h-[520px] rounded-[32px] glass border border-white/5 overflow-hidden">
          <AnimatePresence>
            {cards.map((card) => (
              <motion.div
                key={card.id}
                drag
                dragMomentum={false}
                dragElastic={0.12}
                initial={{ opacity: 0, scale: 0.92, x: card.x, y: card.y }}
                animate={{ opacity: 1, scale: 1, x: card.x, y: card.y }}
                exit={{ opacity: 0, scale: 0.88 }}
                transition={{ type: 'spring', stiffness: 110, damping: 17 }}
                onDragEnd={(_, info) => {
                  setCards((p) => p.map((c) => c.id === card.id ? { ...c, x: c.x + info.offset.x, y: c.y + info.offset.y } : c));
                }}
                className="absolute w-40 glass rounded-2xl p-3 border border-white/10 shadow-xl cursor-grab active:cursor-grabbing"
                style={{ left: 0, top: 0 }}
              >
                {card.preview ? (
                  <img src={card.preview} alt="" className="w-full h-20 object-cover rounded-xl mb-2" />
                ) : (
                  <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-2">file</div>
                )}
                <p className="text-xs font-medium truncate text-white mb-1">{card.file.name}</p>
                <p className="text-[10px] text-neutral-500 mb-2">{(card.file.size / 1024 / 1024).toFixed(1)} MB · {card.status}</p>
                <input
                  value={card.note}
                  onChange={(e) => setCards((p) => p.map((c) => c.id === card.id ? { ...c, note: e.target.value } : c))}
                  placeholder="quiet note"
                  className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none mb-2"
                  onPointerDown={(e) => e.stopPropagation()}
                />
                {card.link && (
                  <a href={card.link} target="_blank" rel="noreferrer" className="text-[10px] text-[#5AC8FA] truncate block">{card.link.split('/').pop()}</a>
                )}
                {card.error && <p className="text-[10px] text-red-400">{card.error}</p>}
                <button
                  onClick={() => setCards((p) => p.filter((c) => c.id !== card.id))}
                  className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white bg-black/40 rounded-full w-5 h-5 grid place-items-center"
                >
                  ×
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {!cards.length && (
            <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm pointer-events-none">
              Files will settle into the current here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
