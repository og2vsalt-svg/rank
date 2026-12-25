import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function EchoHavenPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; name: string; error?: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(arr);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80 * 1024 * 1024 ? 'Large collection — settling may take a moment. Soft note only, no limits.' : null);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || 'echo haven',
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'echo-haven', shared: caption.trim() },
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
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 30% 20%, ${accent}30, transparent 60%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Echo Haven</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 relative">Quiet echoes.</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed mb-8 relative">
            Drop several local files. They settle as soft echoes into the shared database. Each becomes a polished share link with a professional Discord embed. Soft size notes only — never refused. Apple-style springs on frosted glass. Prior desks remain untouched.
          </p>

          <div
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-white/30 transition relative"
          >
            <p className="text-neutral-300">Drop files or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-5 space-y-1 relative">
              {files.map((f) => (
                <p key={f.name} className="text-sm text-neutral-400">
                  {f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB
                </p>
              ))}
            </div>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared echo note (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          <div className="flex items-center gap-3 mb-6 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Echo accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 relative">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {busy ? 'Echoing…' : files.length ? `Echo ${files.length} thread${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3 relative"
              >
                {results.map((r, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 180, damping: 22 }}
                    className="glass rounded-2xl p-4"
                  >
                    <p className="text-sm text-neutral-300 mb-1">{r.name}</p>
                    {r.link ? (
                      <>
                        <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-blue-400 break-all">{r.link}</a>
                        <p className="text-xs text-neutral-500 mt-1">Discord embed ready</p>
                      </>
                    ) : (
                      <p className="text-sm text-red-400">{r.error}</p>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
