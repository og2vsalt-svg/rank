import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type PathCard = {
  id: string;
  file: File;
  note: string;
  preview?: string;
  status: 'idle' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function QuietLumenEchoPathPage() {
  const [cards, setCards] = useState<PathCard[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    const newCards: PathCard[] = arr.map((file) => {
      const id = Math.random().toString(36).slice(2, 10);
      const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      if (file.size > 40_000_000) setWarn('Large file — may feel slower while publishing. No hard limits.');
      return { id, file, note: '', preview, status: 'idle' };
    });
    setCards((p) => [...newCards, ...p]);
  }, []);

  const publishCard = async (card: PathCard) => {
    setCards((p) => p.map((c) => c.id === card.id ? { ...c, status: 'uploading' } : c));
    try {
      const caption = [sharedTitle.trim(), card.note.trim()].filter(Boolean).join(' — ') || card.file.name;
      const res = await publishLocalFile(card.file, {
        caption,
        color: accent,
        cardTitle: sharedTitle.trim() || card.file.name,
        meta: { desk: 'quietlumenechopath', note: card.note.trim() || null },
      });
      const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
      setCards((p) => p.map((c) => c.id === card.id ? { ...c, status: res.ok ? 'done' : 'error', link, error: res.error } : c));
    } catch (e: any) {
      setCards((p) => p.map((c) => c.id === card.id ? { ...c, status: 'error', error: e.message } : c));
    }
  };

  const publishAll = async () => {
    for (const card of cards.filter((c) => c.status === 'idle' || c.status === 'error')) {
      await publishCard(card);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-[#5AC8FA]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Echo Path</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Drop files. They echo along a living path.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop several local files. They settle into a living vertical path of frosted glass cards with staggered Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Shared path title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onDrop(e.dataTransfer.files); }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center mb-6 hover:border-[#5AC8FA]/30 transition cursor-pointer"
            onClick={() => fileRef.current?.click()}
          >
            <p className="text-neutral-300 text-sm">Drop local files here or click to choose</p>
            <input
              ref={fileRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => onDrop(e.target.files || [])}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Path accent</span>
            {cards.length > 0 && (
              <button onClick={publishAll} className="ml-auto text-sm px-4 py-2 rounded-xl glass text-neutral-200 hover:text-white">Publish all</button>
            )}
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative">
            <div className="absolute left-[22px] top-0 bottom-0 w-px bg-white/10" />
            <AnimatePresence>
              {cards.map((card, idx) => (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20, delay: idx * 0.04 }}
                  className="relative pl-12 mb-6"
                >
                  <div className="absolute left-[16px] top-6 w-3 h-3 rounded-full border-2 border-white/20" style={{ background: accent }} />
                  <div className="glass rounded-2xl p-5 border border-white/5">
                    <p className="text-sm font-medium text-white mb-2 truncate">{card.file.name}</p>
                    {card.preview && <img src={card.preview} alt="" className="w-full max-h-40 object-cover rounded-xl mb-3" />}
                    <input
                      value={card.note}
                      onChange={(e) => setCards((p) => p.map((c) => c.id === card.id ? { ...c, note: e.target.value } : c))}
                      placeholder="Quiet note…"
                      className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-500 mb-3 focus:outline-none focus:border-[#5AC8FA]/30"
                    />
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span>{(card.file.size / 1024 / 1024).toFixed(1)} MB · {card.status}</span>
                      <button
                        onClick={() => publishCard(card)}
                        disabled={card.status === 'uploading' || card.status === 'done'}
                        className="text-[#5AC8FA] disabled:opacity-40"
                      >
                        {card.status === 'done' ? 'shared' : card.status === 'uploading' ? 'publishing…' : 'publish'}
                      </button>
                    </div>
                    {card.link && (
                      <a href={card.link} target="_blank" rel="noreferrer" className="text-xs text-[#5AC8FA] truncate block mt-2">{card.link}</a>
                    )}
                    {card.error && <p className="text-xs text-red-400 mt-1">{card.error}</p>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
