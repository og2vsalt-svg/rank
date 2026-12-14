import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietAetherEchoPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warns, setWarns] = useState<(string | null)[]>([]);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(arr);
    setResults([]);
    const newWarns = arr.map(f => f.size > 40_000_000 ? 'Large file — may feel slower. No hard limits.' : null);
    setWarns(newWarns);
    previews.forEach(p => p && URL.revokeObjectURL(p));
    const newPreviews = arr.map(f => f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
    setPreviews(newPreviews);
  }, [previews]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) selectFiles(e.dataTransfer.files);
  }, [selectFiles]);

  const publishAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const outs: { link?: string; error?: string; name: string }[] = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: sharedNote.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'quietaetherecho', shared: sharedNote.trim() || null },
        });
        outs.push({ link: res.embed, error: res.error, name: file.name });
      } catch (e: any) {
        outs.push({ error: e.message, name: file.name });
      }
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 relative overflow-hidden"
        >
          <div className="absolute -bottom-12 -left-12 w-60 h-60 rounded-full blur-[90px] opacity-25 pointer-events-none" style={{ background: accent }} />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Aether Echo</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Files echo softly into place.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop several files. They cascade with delayed Apple-style springs, each echoing the last on frosted glass. Shared note, living accent, live previews. Soft size warnings only. Every share link ships with a polished Discord embed. Different from the pure file vault.
          </p>

          <motion.div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            whileHover={{ scale: 1.004 }}
            whileTap={{ scale: 0.996 }}
            className="border-2 border-dashed border-white/15 rounded-3xl p-8 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            {files.length === 0 ? (
              <div className="text-neutral-400 py-10">
                <p className="text-[15px]">Drop files here</p>
                <p className="text-sm mt-1 text-neutral-500">or click to choose several</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 130, damping: 17, delay: i * 0.08 }}
                    className="flex items-center gap-3 bg-black/30 rounded-2xl p-3 border border-white/5 text-left"
                  >
                    {previews[i] ? (
                      <img src={previews[i]!} alt="" className="w-12 h-12 object-cover rounded-xl shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-neutral-500 text-xs shrink-0">file</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm truncate text-neutral-200">{f.name}</p>
                      <p className="text-[11px] text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                      {warns[i] && <p className="text-[10px] text-amber-300/70 mt-0.5">{warns[i]}</p>}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && selectFiles(e.target.files)}
            />
          </motion.div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Shared echo note (optional)"
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for the echoes and embeds</span>
          </div>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2 mb-4"
              >
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-3 text-sm">
                    <p className="text-neutral-300 truncate">{r.name}</p>
                    {r.link && <a href={r.link} target="_blank" rel="noreferrer" className="text-blue-400 break-all text-xs">{r.link}</a>}
                    {r.error && <p className="text-red-400 text-xs">{r.error}</p>}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.003 }}
            onClick={publishAll}
            disabled={busy || files.length === 0}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Echoing…' : files.length ? `Publish ${files.length} file${files.length > 1 ? 's' : ''}` : 'Choose files'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
