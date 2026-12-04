import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function LumenVeilPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [shared, setShared] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
    const big = arr.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'Some files are large — may feel slower to settle. No hard limits.' : null);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const res = await publishLocalFile(f, {
          caption: [shared, notes[i]].filter(Boolean).join(' · ') || 'settled behind the veil',
          color: accent,
          cardTitle: f.name,
          meta: { desk: 'lumenveil', note: notes[i] || '', shared },
        });
        out.push({ link: res.embed, error: res.error, name: f.name });
      } catch (e: any) {
        out.push({ error: e.message, name: f.name });
      }
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{ background: `radial-gradient(circle at 30% 20%, ${accent}30, transparent 60%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Lumen Veil</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Files settle behind a soft veil.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop several local files. Each reveals itself with a gentle spring veil. Shared caption optional. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files or click</p>
            <p className="text-neutral-500 text-sm mt-1">they settle with soft veil springs</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.05 }}
                className="flex items-center gap-3 mb-3 relative"
              >
                <div className="w-2 h-2 rounded-full" style={{ background: accent }} />
                <div className="flex-1">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <input
                  value={notes[i] || ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [i]: e.target.value }))}
                  placeholder="quiet note"
                  className="bg-black/30 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-600 w-32 focus:outline-none focus:border-white/25"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <textarea
            value={shared}
            onChange={(e) => setShared(e.target.value)}
            placeholder="Shared caption (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none mt-4"
          />

          <div className="flex items-center gap-3 mb-6 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Veil accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 relative">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : files.length ? `Settle ${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3 relative">
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-white mb-1">{r.name}</p>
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
