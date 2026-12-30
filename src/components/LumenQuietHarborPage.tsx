import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

const spring = { type: 'spring' as const, stiffness: 360, damping: 30, mass: 1 };
const softSpring = { type: 'spring' as const, stiffness: 240, damping: 26, mass: 1 };

export default function LumenQuietHarborPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [publishing, setPublishing] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
      const warn = file.size > 40 * 1024 * 1024 ? 'large drop — harbor may feel slow while sending' : null;
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { source: 'lumen-quiet-harbor', accent },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn || warn });
      }
    }
    setResults(outs);
    setPublishing(false);
    setFiles([]);
    setCaption('');
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={softSpring}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#5AC8FA] uppercase mb-2">Lumen Quiet Harbor</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-none">
            Dock. Drift. Share.
          </h1>
          <p className="text-neutral-400 mt-3 text-base max-w-md mx-auto">
            Soft floating harbor for local drops. Gentle drifts, staggered lifts. Soft size notes only — never hard limits. Polished Discord embeds on every link.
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
          className={`glass rounded-[40px] border-2 border-dashed transition-colors cursor-pointer p-14 text-center ${dragOver ? 'border-[#5AC8FA]/60 bg-[#5AC8FA]/5' : 'border-white/10 hover:border-white/20'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onSelect} />
          <motion.div animate={{ y: dragOver ? -6 : 0 }} transition={spring}>
            <div className="w-16 h-16 mx-auto rounded-3xl bg-[#5AC8FA]/10 grid place-items-center mb-4">
              <span className="text-2xl text-[#5AC8FA]">≈</span>
            </div>
            <p className="text-white font-medium">Drop into the harbor</p>
            <p className="text-sm text-neutral-500 mt-1">or click to browse · soft warnings only</p>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={spring}
              className="mt-8 space-y-3"
            >
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i + f.size}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ ...spring, delay: i * 0.04 }}
                  className="glass rounded-2xl px-4 py-3 flex items-center gap-3 border border-white/5"
                  style={{ x: Math.sin(i * 0.8) * 4 }}
                >
                  <div className="w-8 h-8 rounded-xl grid place-items-center text-xs font-medium text-white" style={{ background: accent }}>
                    {f.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB{f.size > 40 * 1024 * 1024 ? ' · large' : ''}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); remove(i); }} className="text-neutral-500 hover:text-white text-sm">×</button>
                </motion.div>
              ))}
              <div className="space-y-3 pt-2">
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Optional shared caption"
                  className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 text-sm focus:outline-none focus:border-[#5AC8FA]/40"
                />
                <div className="flex items-center gap-3">
                  <label className="text-xs text-neutral-500">Accent</label>
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0 cursor-pointer" />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={spring}
                  disabled={publishing}
                  onClick={publish}
                  className="w-full rounded-2xl py-3.5 bg-[#5AC8FA] text-black font-medium text-sm disabled:opacity-50"
                >
                  {publishing ? 'Docking…' : `Dock ${files.length} to public harbor`}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={softSpring}
              className="mt-12 space-y-4"
            >
              <p className="text-sm text-neutral-400 text-center">Docked — Discord-ready links</p>
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ ...spring, delay: i * 0.05 }}
                  className="glass rounded-3xl p-5 border border-white/5"
                >
                  <p className="text-sm font-medium text-white truncate">{r.name}</p>
                  {r.warn && <p className="text-xs text-amber-400/80 mt-1">{r.warn}</p>}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => navigator.clipboard.writeText(r.embed)}
                      className="px-4 py-2 glass rounded-full text-xs text-white"
                    >
                      Copy link
                    </button>
                    <button
                      onClick={() => navigate('share', r.id)}
                      className="px-4 py-2 bg-[#5AC8FA]/80 text-black rounded-full text-xs font-medium"
                    >
                      Open
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-600 mt-2">embed ready · {r.id.slice(0, 8)}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-xs text-neutral-600 mt-16">
          Soft size warnings only. No hard limits. Continuous refinement. Human-crafted.
        </p>
      </div>
    </div>
  );
}
