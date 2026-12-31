import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares } from '../lib/cloudShare';
import { useRouter } from './Router';

const spring = { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.85 };
const softSpring = { type: 'spring' as const, stiffness: 220, damping: 24, mass: 1 };

export default function LumenBreezePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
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

  const remove = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const publish = async () => {
    if (!files.length || publishing) return;
    setPublishing(true);
    const outs: typeof results = [];
    for (const file of files) {
      const warn = file.size > 50 * 1024 * 1024 ? 'very large drop — may feel slow while uploading' : file.size > 20 * 1024 * 1024 ? 'large drop — browser may pause briefly' : null;
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { source: 'lumen-breeze', accent },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn || warn });
      }
    }
    setResults(outs);
    setPublishing(false);
    setFiles([]);
    setCaption('');
    listPublicShares(6).then(setRecent).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={softSpring}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#5AC8FA] uppercase mb-2">Lumen Breeze</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-none">
            Soft floating breeze.
          </h1>
          <p className="text-neutral-400 mt-3 text-base max-w-lg mx-auto">
            Drop local files into a quiet horizontal breeze. Cards float with gentle sway and staggered Apple spring lifts. Shared caption, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.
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
          className={`glass rounded-[36px] border-2 border-dashed transition-all cursor-pointer p-12 text-center ${dragOver ? 'border-[#5AC8FA]/70 bg-[#5AC8FA]/8 scale-[1.015]' : 'border-white/10 hover:border-white/25'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onSelect} />
          <motion.div animate={{ y: dragOver ? -4 : 0 }} transition={spring}>
            <div className="w-16 h-16 mx-auto rounded-[24px] bg-gradient-to-br from-[#5AC8FA]/25 to-[#0A84FF]/10 grid place-items-center mb-4 shadow-md">
              <span className="text-2xl text-[#5AC8FA]">⇐</span>
            </div>
            <p className="text-white font-medium">Drop local files into the breeze</p>
            <p className="text-sm text-neutral-500 mt-1">click to browse · soft warnings for large files only</p>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={spring}
              className="mt-10 overflow-x-auto pb-4"
            >
              <div className="flex gap-4 min-w-max px-2">
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i + f.size}
                    initial={{ opacity: 0, y: 20, rotate: -2 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ ...spring, delay: i * 0.04 }}
                    whileHover={{ y: -6, transition: spring }}
                    className="glass rounded-2xl p-4 w-48 shrink-0 border border-white/5 apple-card relative"
                    style={{ boxShadow: `0 8px 24px ${accent}15` }}
                  >
                    <div className="w-10 h-10 rounded-xl grid place-items-center text-sm font-medium text-white mb-3" style={{ background: accent }}>
                      {f.name.slice(0, 1).toUpperCase()}
                    </div>
                    <p className="text-sm text-white truncate font-medium">{f.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{(f.size / 1024 / 1024).toFixed(1)} MB{f.size > 20 * 1024 * 1024 ? ' · large' : ''}</p>
                    <button onClick={(e) => { e.stopPropagation(); remove(i); }} className="absolute top-2 right-2 text-neutral-500 hover:text-white text-lg leading-none">×</button>
                  </motion.div>
                ))}
              </div>
              <div className="space-y-4 pt-6 max-w-md mx-auto">
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Optional shared caption for the breeze"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder:text-neutral-500 text-sm focus:outline-none focus:border-[#5AC8FA]/50 transition"
                />
                <div className="flex items-center gap-3 justify-center">
                  <label className="text-xs text-neutral-500">Living accent</label>
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-11 h-9 rounded-lg bg-transparent border-0 cursor-pointer" />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={spring}
                  disabled={publishing}
                  onClick={publish}
                  className="w-full rounded-2xl py-4 bg-[#5AC8FA] text-black font-medium text-sm disabled:opacity-50 shadow-lg"
                >
                  {publishing ? 'Publishing to breeze…' : `Publish ${files.length} file${files.length > 1 ? 's' : ''} to public database`}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={softSpring}
              className="mt-12 space-y-4"
            >
              <p className="text-sm text-neutral-400 text-center">Published — Discord-ready share links</p>
              {results.map((r) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={spring}
                  className="glass rounded-3xl p-5 border border-white/5 max-w-md mx-auto"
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
            transition={{ delay: 0.15, ...softSpring }}
            className="mt-16"
          >
            <p className="text-sm text-neutral-400 text-center mb-4">Recent public shares</p>
            <div className="flex gap-3 overflow-x-auto pb-2 px-1">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ scale: 1.03, y: -2 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl px-4 py-3 text-left shrink-0 w-40 border border-white/5"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#5AC8FA]/20 grid place-items-center text-xs text-[#5AC8FA] mb-2">
                    {s.name?.slice(0, 1) || '?'}
                  </div>
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <p className="text-center text-xs text-neutral-600 mt-20">
          Soft size warnings only. No hard limits. Continuous refinement with Apple-style springs. Distinct breeze arrangement.
        </p>
      </div>
    </div>
  );
}
