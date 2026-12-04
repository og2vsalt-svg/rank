import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function LumenSanctumPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [vow, setVow] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; name: string; error?: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next]);
    const big = next.filter((f) => f.size > 40 * 1024 * 1024);
    if (big.length) {
      setWarns((w) => [...w, `${big.length} large file${big.length > 1 ? 's' : ''} — may feel slower to settle. No hard limits.`]);
    }
  }, []);

  const remove = (i: number) => setFiles((f) => f.filter((_, idx) => idx !== i));

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: vow.trim() || `settled in ${title.trim() || 'the sanctum'}`,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'lumensanctum', sanctum: title.trim() || 'quiet sanctum', vow: vow.trim() },
        });
        out.push({ link: res.embed, name: file.name, error: res.error });
      } catch (e: any) {
        out.push({ name: file.name, error: e.message });
      }
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="glass rounded-[42px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 30% 20%, ${accent}30, transparent 60%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Lumen Sanctum</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">A quiet place to settle.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop several local files into a living sanctum. They float with soft spring orbits. Shared title and quiet vow. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files or click</p>
            <p className="text-neutral-500 text-sm mt-1">they settle with soft motion</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-6 relative space-y-2">
              <AnimatePresence>
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    initial={{ opacity: 0, x: -12, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                    className="flex items-center justify-between bg-black/30 rounded-2xl px-4 py-3 text-sm"
                  >
                    <span className="truncate text-neutral-200">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</span>
                    <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs ml-3">remove</button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Sanctum title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition relative"
          />

          <textarea
            value={vow}
            onChange={(e) => setVow(e.target.value)}
            placeholder="Quiet vow or shared caption (optional)"
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          <div className="flex items-center gap-3 mb-6 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Sanctum accent</span>
          </div>

          {warns.map((w, i) => (
            <p key={i} className="text-[13px] text-amber-300/80 mb-2 relative">{w}</p>
          ))}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {busy ? 'Settling into the sanctum…' : files.length ? `Seal ${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files first'}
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
                        <p className="text-xs text-neutral-500 mt-1">Discord embed ready on this link</p>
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
