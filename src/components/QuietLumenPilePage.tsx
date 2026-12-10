import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';
import Navbar from './Navbar';

interface PileCard {
  id: string;
  file: File;
  note: string;
  color: string;
  preview?: string;
  order: number;
}

const ACCENTS = ['#0A84FF', '#AF52DE', '#30D158', '#FF9F0A', '#FF375F', '#64D2FF', '#BF5AF2'];

export default function QuietLumenPilePage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Quiet lumen pile');
  const [sharedNote, setSharedNote] = useState('');
  const [cards, setCards] = useState<PileCard[]>([]);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ url: string; warn?: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addCard = useCallback((file: File) => {
    const id = Math.random().toString(36).slice(2, 10);
    const color = ACCENTS[Math.floor(Math.random() * ACCENTS.length)];
    const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
    setCards((prev) => {
      const order = prev.length;
      return [...prev, { id, file, note: '', color, preview, order }];
    });
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    Array.from(e.dataTransfer.files).forEach(addCard);
  }, [addCard]);

  const onFiles = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files || []).forEach(addCard);
    if (inputRef.current) inputRef.current.value = '';
  }, [addCard]);

  const updateNote = (id: string, note: string) => {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, note } : c)));
  };

  const removeCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id).map((c, i) => ({ ...c, order: i })));
  };

  const moveUp = (id: string) => {
    setCards((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next.map((c, i) => ({ ...c, order: i }));
    });
  };

  const publishAll = useCallback(async () => {
    if (cards.length === 0) {
      setError('drop a few files first');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    const out: { url: string; warn?: string; name: string }[] = [];

    try {
      await addFiles(cards.map((c) => c.file), 'quietlumenpile');
      for (const card of cards) {
        const pub = await publishLocalFile(card.file, {
          caption: card.note || sharedNote || 'lumen pile piece',
          cardTitle: title,
          color: card.color,
          meta: { note: card.note.slice(0, 800), lumenPile: true, order: card.order },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          out.push({ url: urls.embed, warn: pub.warn || undefined, name: card.file.name });
        }
      }
      setResults(out);
    } catch (e: any) {
      setError(e?.message || 'something went wrong');
    }
    setUploading(false);
  }, [cards, title, sharedNote, addFiles]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[#64D2FF] text-sm tracking-wide mb-3">quiet lumen pile</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-3">stack quietly.</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">
            Drop several local files. They settle into a living vertical pile of frosted glass cards with staggered Apple-style springs. Shared title, per-card quiet notes, cool accents. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title for embeds"
            className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40 transition"
          />
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="shared quiet note (optional)"
            className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40 transition"
          />
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative min-h-[200px] rounded-3xl border border-dashed border-white/10 bg-white/[0.015] mb-8 cursor-pointer flex items-center justify-center"
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onFiles} />
          {cards.length === 0 && (
            <div className="text-neutral-500 text-sm pointer-events-none">
              drop files here — or click to browse
            </div>
          )}
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {cards.map((card, index) => (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: index * 0.04 }}
                className="rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 p-4 shadow-xl"
                style={{ marginLeft: `${index * 8}px` }}
              >
                {card.preview && (
                  <img src={card.preview} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />
                )}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style={{ backgroundColor: card.color }} />
                  <p className="text-sm font-medium truncate flex-1">{card.file.name}</p>
                  <div className="flex gap-1">
                    <button onClick={() => moveUp(card.id)} className="text-neutral-500 hover:text-white text-xs px-1">↑</button>
                    <button onClick={() => removeCard(card.id)} className="text-neutral-500 hover:text-white text-xs px-1">×</button>
                  </div>
                </div>
                <p className="text-[11px] text-neutral-500 mb-2">
                  {(card.file.size / 1024 / 1024).toFixed(1)} MB
                  {card.file.size > 40 * 1024 * 1024 && (
                    <span className="text-amber-400 ml-1">· large, may feel slow</span>
                  )}
                </p>
                <textarea
                  value={card.note}
                  onChange={(e) => updateNote(card.id, e.target.value)}
                  placeholder="quiet note for this file"
                  rows={2}
                  className="w-full bg-white/[0.03] border border-white/5 rounded-xl px-2.5 py-1.5 text-[11px] focus:outline-none focus:border-white/20 resize-none"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-8 flex justify-center">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publishAll}
            disabled={uploading || cards.length === 0}
            className="px-10 py-3.5 rounded-full bg-[#64D2FF] text-black text-sm font-medium disabled:opacity-40 transition"
          >
            {uploading ? 'sending…' : `publish ${cards.length || ''} card${cards.length === 1 ? '' : 's'}`}
          </motion.button>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-center text-sm text-red-400">
            {error}
          </motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 space-y-3"
            >
              <p className="text-sm text-neutral-400 text-center mb-4">ready — copy any Discord-ready link</p>
              {results.map((r, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm truncate">{r.name}</p>
                    {r.warn && <p className="text-xs text-amber-400 mt-0.5">{r.warn}</p>}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.url)}
                    className="px-4 py-1.5 rounded-full bg-white/10 text-xs hover:bg-white/15 shrink-0"
                  >
                    copy link
                  </button>
                </div>
              ))}
              <button onClick={() => navigate('home')} className="block mx-auto mt-4 text-xs text-neutral-500 hover:text-white">
                back home
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
