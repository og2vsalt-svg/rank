import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function OrbitLoomPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('quiet orbit');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; name: string; error?: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(arr);
    const big = arr.some(f => f.size > 50 * 1024 * 1024);
    setWarn(big ? 'One or more files are large — orbiting may take a little longer. Soft warning only.' : null);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const res = await publishLocalFile(file, {
          caption: `${title} · step ${i + 1}`,
          color: accent,
          cardTitle: `${title} ${i + 1}`,
          meta: { desk: 'orbit-loom', sequence: i + 1, total: files.length },
        });
        out.push({ name: file.name, link: res.embed, error: res.error });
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
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute -inset-20 opacity-30 pointer-events-none blur-3xl"
            style={{ background: `conic-gradient(from 180deg, ${accent}20, transparent, ${accent}10)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Orbit Loom</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Living sequence.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop local files into a quiet orbit. They settle one after another into the database under a shared title. Each link carries a polished Discord embed. Soft size warnings only. No hard limits. Apple-style springs. All prior features preserved. No traces of boosting.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Orbit title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative"
          />

          <div
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-white/30 transition relative"
          >
            <p className="text-neutral-300">Choose files for the orbit</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <p className="text-sm text-neutral-400 mb-4 relative">{files.length} file{files.length > 1 ? 's' : ''} ready to orbit</p>
          )}

          <div className="flex items-center gap-3 mb-6 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Orbit accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 relative">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {busy ? 'Orbiting…' : files.length ? 'Launch orbit' : 'Add files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-3 relative">
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-neutral-300">{r.name}</p>
                    {r.link ? (
                      <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-blue-400 break-all">{r.link}</a>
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
