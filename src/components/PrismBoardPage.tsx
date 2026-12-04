import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

interface BoardItem {
  id: string;
  file: File;
  note: string;
  preview: string | null;
}

export default function PrismBoardPage() {
  const [items, setItems] = useState<BoardItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((files: FileList | File[]) => {
    const next: BoardItem[] = [];
    let large = false;
    Array.from(files).forEach((f) => {
      if (f.size > 40 * 1024 * 1024) large = true;
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : null;
      next.push({ id, file: f, note: '', preview });
    });
    setItems((prev) => [...prev, ...next]);
    setWarn(large ? 'Some files are large — may feel slower to settle. No hard limits.' : null);
  }, []);

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const publishAll = async () => {
    if (items.length === 0 || busy) return;
    setBusy(true);
    setResults([]);
    const outs: { link?: string; error?: string; name: string }[] = [];
    for (const it of items) {
      try {
        const caption = [sharedNote.trim(), it.note.trim()].filter(Boolean).join(' · ') || 'prism board piece';
        const res = await publishLocalFile(it.file, {
          caption,
          color: accent,
          cardTitle: it.file.name,
          meta: { desk: 'prismboard', note: it.note.trim() },
        });
        outs.push({ link: res.embed, error: res.error, name: it.file.name });
      } catch (e: any) {
        outs.push({ error: e.message, name: it.file.name });
      }
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 30% 20%, ${accent}30, transparent 60%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Prism Board</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">A living pinboard.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop several local files. Each settles as a quiet card with its own note. Shared caption optional. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-10 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files or click to add</p>
            <p className="text-neutral-500 text-sm mt-1">multiple intentional drops</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 relative">{warn}</p>}

          <div className="grid gap-4 mb-6 relative">
            <AnimatePresence>
              {items.map((it) => (
                <motion.div
                  key={it.id}
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="glass rounded-2xl p-4 flex gap-4 items-start"
                >
                  {it.preview ? (
                    <img src={it.preview} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white/5 grid place-items-center text-xs text-neutral-500 shrink-0">file</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{it.file.name}</p>
                    <p className="text-xs text-neutral-500">{(it.file.size / 1024 / 1024).toFixed(1)} MB</p>
                    <input
                      value={it.note}
                      onChange={(e) => updateNote(it.id, e.target.value)}
                      placeholder="Quiet note for this piece"
                      className="mt-2 w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/25"
                    />
                  </div>
                  <button onClick={() => remove(it.id)} className="text-neutral-500 hover:text-white text-sm shrink-0">×</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Shared caption (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          <div className="flex items-center gap-3 mb-6 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Board accent</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publishAll}
            disabled={busy || items.length === 0}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {busy ? 'Settling the board…' : items.length ? `Publish ${items.length} piece${items.length > 1 ? 's' : ''}` : 'Add files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3 relative"
              >
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-neutral-300 mb-1 truncate">{r.name}</p>
                    {r.link ? (
                      <>
                        <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-blue-400 break-all">{r.link}</a>
                        <p className="text-xs text-neutral-500 mt-1">Discord embed ready</p>
                      </>
                    ) : (
                      <p className="text-sm text-red-400">{r.error}</p>
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
