import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

const PRISM = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#0A84FF', '#AF52DE', '#FF2D55'];

export default function PrismLoomPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [accents, setAccents] = useState<string[]>([]);
  const [shared, setShared] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string; color: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    setFiles(prev => [...prev, ...arr]);
    setAccents(prev => [...prev, ...arr.map((_, i) => PRISM[(prev.length + i) % PRISM.length])]);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 60 * 1024 * 1024 ? 'Large loom — may feel slower to settle. No hard limits.' : null);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const outs: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const color = accents[i] || PRISM[i % PRISM.length];
      try {
        const res = await publishLocalFile(file, {
          caption: shared.trim() || 'woven into the prism loom',
          color,
          cardTitle: file.name,
          meta: { desk: 'prismloom', index: i },
        });
        outs.push({ link: res.embed, error: res.error, name: file.name, color });
      } catch (e: any) {
        outs.push({ error: e.message, name: file.name, color });
      }
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-gradient-to-br from-purple-500/30 via-blue-500/20 to-pink-500/20" />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative text-purple-300">Prism Loom</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Weave light into threads.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop several local files. Each settles with its own living prism accent and staggered spring motion. Shared quiet caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files or click</p>
            <p className="text-neutral-500 text-sm mt-1">each thread gets its own color</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="space-y-2 mb-7 relative">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.04 }}
                  className="flex items-center gap-3 bg-black/30 rounded-2xl px-4 py-3"
                >
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ background: accents[i] }} />
                  <span className="text-sm text-neutral-300 truncate flex-1">{f.name}</span>
                  <span className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </motion.div>
              ))}
            </div>
          )}

          <textarea
            value={shared}
            onChange={(e) => setShared(e.target.value)}
            placeholder="Shared caption (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 relative">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative bg-gradient-to-r from-purple-500 to-blue-500"
          >
            {busy ? 'Weaving…' : files.length ? `Weave ${files.length} thread${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3 relative"
              >
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4 flex items-start gap-3">
                    <div className="w-2 h-full rounded-full shrink-0 mt-1" style={{ background: r.color }} />
                    <div>
                      <p className="text-sm text-neutral-300 mb-1">{r.name}</p>
                      {r.link ? (
                        <>
                          <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-blue-400 break-all">{r.link}</a>
                          <p className="text-xs text-neutral-500 mt-1">Discord embed ready</p>
                        </>
                      ) : (
                        <p className="text-sm text-red-400">{r.error}</p>
                      )}
                    </div>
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
