import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares } from '../lib/cloudShare';
import { useRouter } from './Router';

const spring = { type: 'spring' as const, stiffness: 380, damping: 28, mass: 0.85 };
const softSpring = { type: 'spring' as const, stiffness: 220, damping: 24, mass: 1.05 };

export default function LumenAtelierPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [publishing, setPublishing] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 24));
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length) setFiles((prev) => [...prev, ...selected].slice(0, 24));
  };

  const remove = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setNotes((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });
  };

  const publish = async () => {
    if (!files.length || publishing) return;
    setPublishing(true);
    const outs: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const warn = file.size > 45 * 1024 * 1024 ? 'very large drop — may feel slow while uploading' : file.size > 18 * 1024 * 1024 ? 'large drop — browser may pause briefly' : null;
      const res = await publishLocalFile(file, {
        caption: caption.trim() || notes[i]?.trim() || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { source: 'lumen-atelier', accent, note: notes[i] || null },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn || warn });
      }
    }
    setResults(outs);
    setPublishing(false);
    setFiles([]);
    setNotes({});
    setCaption('');
    listPublicShares(6).then(setRecent).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={softSpring}
          className="text-center mb-14"
        >
          <p className="text-[13px] tracking-widest text-[#5AC8FA] uppercase mb-2">Lumen Atelier</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-none">
            Arrange quietly.
          </h1>
          <p className="text-neutral-400 mt-3 text-base max-w-md mx-auto">
            A refined studio for local files. Drop, note, and publish with living accents. Soft performance notes only — never hard limits. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={spring}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[36px] border-2 border-dashed transition-all cursor-pointer p-16 text-center ${dragOver ? 'border-[#5AC8FA]/70 bg-[#5AC8FA]/8 scale-[1.015]' : 'border-white/10 hover:border-white/20'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onSelect} />
          <motion.div animate={{ y: dragOver ? -8 : 0 }} transition={spring}>
            <div className="w-22 h-22 mx-auto rounded-[32px] bg-gradient-to-br from-[#5AC8FA]/25 to-[#0A84FF]/10 grid place-items-center mb-6 shadow-xl">
              <span className="text-4xl text-[#5AC8FA]">✦</span>
            </div>
            <p className="text-white font-medium text-lg">Drop files into the atelier</p>
            <p className="text-sm text-neutral-500 mt-2">click or drag · soft warnings for large drops only</p>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={spring}
              className="mt-10 space-y-4"
            >
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i + f.size}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ ...spring, delay: i * 0.03 }}
                  className="glass rounded-3xl p-4 border border-white/5 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl grid place-items-center text-sm font-medium text-white" style={{ background: accent }}>
                      {f.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{f.name}</p>
                      <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB{f.size > 18 * 1024 * 1024 ? ' · large' : ''}</p>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); remove(i); }} className="text-neutral-500 hover:text-white text-xl leading-none">×</button>
                  </div>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [i]: e.target.value }))}
                    placeholder="Optional note for this piece"
                    className="w-full bg-black/30 border border-white/8 rounded-xl px-3 py-2 text-white placeholder:text-neutral-600 text-xs focus:outline-none focus:border-[#5AC8FA]/40"
                  />
                </motion.div>
              ))}
              <div className="space-y-5 pt-4">
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Optional shared caption for the collection"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder:text-neutral-500 text-sm focus:outline-none focus:border-[#5AC8FA]/50 transition"
                />
                <div className="flex items-center gap-3">
                  <label className="text-xs text-neutral-500">Living accent</label>
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-10 rounded-xl bg-transparent border-0 cursor-pointer" />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={spring}
                  disabled={publishing}
                  onClick={publish}
                  className="w-full rounded-2xl py-4 bg-[#5AC8FA] text-black font-medium text-sm disabled:opacity-50 shadow-lg"
                >
                  {publishing ? 'Arranging in the atelier…' : `Publish ${files.length} piece${files.length > 1 ? 's' : ''}`}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={softSpring}
              className="mt-14 space-y-4"
            >
              <p className="text-sm text-neutral-400 text-center">Published — Discord-ready share links</p>
              {results.map((r) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={spring}
                  className="glass rounded-3xl p-5 border border-white/5"
                >
                  <p className="text-sm font-medium text-white truncate">{r.name}</p>
                  {r.warn && <p className="text-xs text-amber-400/90 mt-1">{r.warn}</p>}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => navigator.clipboard.writeText(r.embed)}
                      className="px-4 py-2 glass rounded-full text-xs text-white hover:bg-white/10"
                    >
                      Copy link
                    </button>
                    <button
                      onClick={() => navigate('share', r.id)}
                      className="px-4 py-2 bg-[#5AC8FA] text-black rounded-full text-xs font-medium"
                    >
                      Open share
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-600 mt-2">embed ready · {r.id.slice(0, 8)}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25, ...softSpring }}
            className="mt-16"
          >
            <p className="text-sm text-neutral-400 text-center mb-4">Recent public shares</p>
            <div className="grid gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl px-4 py-3 text-left flex items-center gap-3 border border-white/5"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#5AC8FA]/20 grid place-items-center text-xs text-[#5AC8FA]">
                    {s.name?.slice(0, 1) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{s.name}</p>
                    <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <p className="text-center text-xs text-neutral-600 mt-20">
          Soft size warnings only. No hard limits. Continuous refinement with Apple-style springs.
        </p>
      </div>
    </div>
  );
}
