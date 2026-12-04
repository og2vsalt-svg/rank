import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietLumenDropPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [accent, setAccent] = useState('#0A84FF');
  const [shared, setShared] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; name: string; error?: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
    setNotes((prev) => [...prev, ...arr.map(() => '')]);
    setWarns((prev) => [
      ...prev,
      ...arr.map((f) =>
        f.size > 40 * 1024 * 1024
          ? `${f.name}: large file — may feel slower to settle. No hard limits.`
          : ''
      ),
    ]);
  }, []);

  const updateNote = (i: number, v: string) => {
    setNotes((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  };

  const remove = (i: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setNotes((prev) => prev.filter((_, idx) => idx !== i));
    setWarns((prev) => prev.filter((_, idx) => idx !== i));
  };

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const res = await publishLocalFile(f, {
          caption: notes[i].trim() || shared.trim() || 'a quiet lumen drop',
          color: accent,
          cardTitle: f.name,
          meta: { desk: 'quietlumendrop', note: notes[i].trim(), shared: shared.trim() },
        });
        out.push({ link: res.embed, name: f.name, error: res.error });
      } catch (e: any) {
        out.push({ name: f.name, error: e.message });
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
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{ background: `radial-gradient(circle at center, ${accent}25, transparent 70%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>
            Quiet Lumen Drop
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Settled light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop several local files into a quiet lumen. Attach a private note to each. Shared caption and living accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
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
            <p className="text-neutral-500 text-sm mt-1">multiple quiet drops</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          <textarea
            value={shared}
            onChange={(e) => setShared(e.target.value)}
            placeholder="Shared quiet caption (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          <div className="flex items-center gap-3 mb-8 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Lumen accent</span>
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i + f.size}
                initial={{ opacity: 0, scale: 0.94, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 140, damping: 20, delay: i * 0.04 }}
                className="glass rounded-2xl p-4 mb-3 relative flex items-start gap-4"
              >
                <div className="flex-1">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  {warns[i] && <p className="text-xs text-amber-300/80 mt-1">{warns[i]}</p>}
                  <input
                    value={notes[i]}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="Private note"
                    className="mt-2 w-full bg-black/20 border border-white/8 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </div>
                <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white shrink-0 pt-1">
                  remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative mt-4"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : files.length ? `Publish ${files.length} lumen${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-3 relative"
              >
                <p className="text-sm text-neutral-300">Lumens settled</p>
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-3">
                    <p className="text-sm text-white truncate">{r.name}</p>
                    {r.link ? (
                      <>
                        <a href={r.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 break-all">{r.link}</a>
                        <p className="text-[11px] text-neutral-500 mt-0.5">Discord embed ready on this link</p>
                      </>
                    ) : (
                      <p className="text-xs text-red-400">{r.error}</p>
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
