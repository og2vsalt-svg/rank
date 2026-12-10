import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Card = {
  id: string;
  file: File;
  note: string;
  x: number;
  y: number;
  preview?: string;
};

export default function QuietLumenAtlasPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [title, setTitle] = useState('Quiet atlas');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{name: string; embed: string; warn?: string|null}[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: File[]) => {
    const next: Card[] = list.map((file, i) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) preview = URL.createObjectURL(file);
      return {
        id,
        file,
        note: '',
        x: 40 + (i % 4) * 180,
        y: 40 + Math.floor(i / 4) * 140,
        preview,
      };
    });
    setCards((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    addFiles(Array.from(e.dataTransfer.files));
  };

  const publish = async () => {
    if (!cards.length) return;
    setBusy(true);
    const out = [];
    for (const card of cards) {
      const res = await publishLocalFile(card.file, {
        caption: card.note || undefined,
        cardTitle: title,
        color: accent,
        meta: { atlas: true },
      });
      if (res.ok && res.id) {
        out.push({ name: card.file.name, embed: shareUrls(res.id).embed, warn: res.warn || null });
      }
    }
    setResults(out);
    setBusy(false);
  };

  const large = cards.some((c) => c.file.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 20 }}>
          <p className="text-[#64D2FF] text-sm tracking-wide mb-2">quiet lumen atlas</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">Arrange your files on the atlas.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">
            Drop local files. Drag the frosted glass cards into any free-form layout with soft Apple-style springs. Shared title, per-card notes, cool accent. Soft size warnings only. Polished Discord embeds on every link.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#64D2FF]/40"
            />
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-12 rounded-full border-0 cursor-pointer" />
          </div>

          <div
            className="relative glass rounded-3xl border-2 border-dashed border-white/10 min-h-[480px] mb-6 overflow-hidden"
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(Array.from(e.target.files))} />
            <p className="absolute inset-0 grid place-items-center text-sm text-neutral-500 pointer-events-none">drop files or click to add</p>

            <AnimatePresence>
              {cards.map((card) => (
                <motion.div
                  key={card.id}
                  drag
                  dragMomentum={false}
                  initial={{ opacity: 0, scale: 0.9, x: card.x, y: card.y }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                  style={{ x: card.x, y: card.y, position: 'absolute' }}
                  className="glass rounded-2xl p-3 w-40 cursor-grab active:cursor-grabbing"
                  onDragEnd={(_, info) => {
                    setCards((prev) => prev.map((c) => c.id === card.id ? { ...c, x: c.x + info.offset.x, y: c.y + info.offset.y } : c));
                  }}
                >
                  {card.preview ? (
                    <img src={card.preview} alt="" className="w-full h-20 object-cover rounded-xl mb-2" />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-xs text-neutral-500 mb-2">file</div>
                  )}
                  <p className="text-xs font-medium truncate">{card.file.name}</p>
                  <input
                    value={card.note}
                    onChange={(e) => setCards((prev) => prev.map((c) => c.id === card.id ? { ...c, note: e.target.value } : c))}
                    placeholder="note"
                    className="mt-1 w-full bg-transparent text-[10px] text-neutral-400 focus:outline-none"
                    onClick={(e) => e.stopPropagation()}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {large && <p className="text-xs text-amber-300/80 mb-4">large files detected — upload may feel slow. no hard limit.</p>}

          {cards.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={publish}
              className="w-full py-3.5 rounded-full text-black font-medium disabled:opacity-50"
              style={{ background: accent }}
            >
              {busy ? 'publishing atlas…' : `publish ${cards.length} files`}
            </motion.button>
          )}

          {results.length > 0 && (
            <div className="mt-8 space-y-3">
              {results.map((r) => (
                <div key={r.embed} className="glass rounded-2xl p-4">
                  <p className="text-sm font-medium">{r.name}</p>
                  <a href={r.embed} className="text-xs text-[#64D2FF] break-all hover:underline">{r.embed}</a>
                  {r.warn && <p className="text-xs text-amber-300/80 mt-1">{r.warn}</p>}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
