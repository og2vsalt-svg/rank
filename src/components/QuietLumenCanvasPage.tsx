import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Card = {
  file: File;
  preview?: string;
  id: string;
  note: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  x: number;
  y: number;
};

export default function QuietLumenCanvasPage() {
  const { navigate } = useRouter();
  const [cards, setCards] = useState<Card[]>([]);
  const [title, setTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 60_000_000 ? 'Large canvas — may feel slow while uploading. No hard limits, just a soft warning.' : null);
    const next: Card[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      note: '',
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      x: 40 + (i % 4) * 220,
      y: 40 + Math.floor(i / 4) * 180,
    }));
    setCards((p) => [...p, ...next]);
  }, []);

  const updatePos = (id: string, x: number, y: number) => {
    setCards((p) => p.map((c) => c.id === id ? { ...c, x, y } : c));
  };

  const publish = async () => {
    if (!cards.length || busy) return;
    setBusy(true);
    for (const card of cards) {
      if (card.status === 'done') continue;
      setCards((p) => p.map((i) => i.id === card.id ? { ...i, status: 'uploading' } : i));
      try {
        const caption = [title.trim(), sharedNote.trim(), card.note.trim()].filter(Boolean).join(' · ') || card.file.name;
        const res = await publishLocalFile(card.file, {
          caption,
          color: accent,
          cardTitle: title.trim() || card.file.name,
          meta: {
            desk: 'quietlumencanvas',
            canvasTitle: title.trim() || null,
            sharedNote: sharedNote.trim() || null,
            cardNote: card.note.trim() || null,
            posX: card.x,
            posY: card.y,
          },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setCards((p) => p.map((i) =>
          i.id === card.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
      } catch (e: any) {
        setCards((p) => p.map((i) => i.id === card.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  const copyAll = async () => {
    const links = cards.filter(i => i.link).map(i => i.link).join('\n');
    if (links) {
      try {
        await navigator.clipboard.writeText(links);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[40px] p-6 md:p-10 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#5AC8FA]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-16 w-72 h-72 bg-[#0A84FF]/6 rounded-full blur-3xl pointer-events-none" />

          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Canvas</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Arrange freely on a living canvas.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-6">
            Drop local files. Drag the frosted glass cards into any arrangement with soft Apple-style springs. Shared title and note, per-card quiet captions, cool accent. Positions remembered. Soft size warnings only — never hard limits. Polished Discord embeds on every link. A different experience from the pure file vault. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/25'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/25')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/25');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/30 transition bg-black/20"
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

          <div className="grid md:grid-cols-2 gap-4 mb-5">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Canvas title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition"
            />
            <div className="flex items-center gap-3">
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
              <span className="text-[13px] text-neutral-500">Canvas accent</span>
            </div>
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared quiet note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-4">{warn}</p>}

          <div
            ref={canvasRef}
            className="relative bg-black/30 border border-white/5 rounded-3xl min-h-[480px] mb-6 overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)', backgroundSize: '24px 24px' }}
          >
            <AnimatePresence>
              {cards.map((card) => (
                <motion.div
                  key={card.id}
                  drag
                  dragMomentum={false}
                  dragElastic={0.08}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1, x: card.x, y: card.y }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                  onDragEnd={(_, info) => updatePos(card.id, card.x + info.offset.x, card.y + info.offset.y)}
                  className="absolute w-52 glass rounded-2xl p-3 cursor-grab active:cursor-grabbing border border-white/10 shadow-xl"
                  style={{ touchAction: 'none' }}
                >
                  <div className="flex items-start gap-2 mb-2">
                    {card.preview ? (
                      <img src={card.preview} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-white/5 grid place-items-center text-[9px] text-neutral-500 shrink-0">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate text-white">{card.file.name}</p>
                      <p className="text-[10px] text-neutral-500">{(card.file.size / 1024 / 1024).toFixed(1)} MB · {card.status}</p>
                    </div>
                    <button
                      onClick={() => setCards((p) => p.filter((i) => i.id !== card.id))}
                      className="text-neutral-500 hover:text-white text-xs leading-none"
                    >
                      ×
                    </button>
                  </div>
                  <input
                    value={card.note}
                    onChange={(e) => setCards((p) => p.map((i) => i.id === card.id ? { ...i, note: e.target.value } : i))}
                    placeholder="Quiet note"
                    className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1.5 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none"
                    onPointerDown={(e) => e.stopPropagation()}
                  />
                  {card.link && (
                    <button
                      onClick={() => navigate('share', card.link!.split('/').pop() || '')}
                      className="text-[10px] text-sky-400 truncate block mt-1.5 text-left w-full"
                    >
                      {card.link}
                    </button>
                  )}
                  {card.error && <p className="text-[10px] text-red-400 mt-1">{card.error}</p>}
                </motion.div>
              ))}
            </AnimatePresence>
            {cards.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
                Cards appear here — drag them freely
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <motion.button
              whileTap={{ scale: 0.985 }}
              whileHover={{ scale: 1.005 }}
              onClick={publish}
              disabled={busy || !cards.length}
              className="flex-1 rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
              style={{ background: accent }}
            >
              {busy ? 'Settling…' : cards.length ? `Publish ${cards.length} on canvas` : 'Drop files first'}
            </motion.button>
            {cards.some(i => i.link) && (
              <motion.button
                whileTap={{ scale: 0.985 }}
                onClick={copyAll}
                className="px-5 rounded-2xl py-4 text-[15px] font-medium glass text-white"
              >
                {copied ? 'Copied' : 'Copy links'}
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
