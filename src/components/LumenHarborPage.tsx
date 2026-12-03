import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function LumenHarborPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    if (!next.length) return;
    const big = next.some((f) => f.size > 40 * 1024 * 1024);
    if (big) setError('Large files detected — may feel slow while uploading. No hard limit.');
    else setError('');
    setFiles((prev) => [...prev, ...next].slice(0, 24));
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    add(e.dataTransfer.files);
  }, [add]);

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setResults([]);
    setError('');
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setProgress(Math.round(((i + 0.3) / files.length) * 100));
      const res = await publishLocalFile(f, {
        caption: note.trim() || undefined,
        color: accent,
        cardTitle: f.name,
      });
      setProgress(Math.round(((i + 1) / files.length) * 100));
      if (res.ok && res.id && res.embed) {
        out.push({ id: res.id, name: f.name, embed: res.embed, warn: res.warn });
      } else {
        setError(res.error || `Could not publish ${f.name}`);
      }
    }
    setResults(out);
    setBusy(false);
    setProgress(100);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="space-y-8"
        >
          <div className="text-center">
            <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen harbor</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1">Quiet arrivals.</h1>
            <p className="text-neutral-400 mt-2 text-sm max-w-md mx-auto">Drop several local files into one harbor. Shared note and living accent. Soft size warnings only. Every link ships with a polished Discord embed.</p>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            className={`glass rounded-[2rem] p-12 text-center border-2 border-dashed cursor-pointer transition-colors ${dragging ? 'border-[#0A84FF] bg-white/8' : 'border-white/12'}`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && add(e.target.files)}
            />
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click to choose'}</p>
            <p className="text-xs text-neutral-500 mt-2">Apple-style springs · frosted glass · no hard limits</p>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass rounded-2xl px-4 py-3 flex items-center justify-between text-sm"
                >
                  <span className="truncate text-white">{f.name}</span>
                  <span className="text-neutral-500 text-xs shrink-0 ml-3">{pretty(f.size)}</span>
                </motion.div>
              ))}
              <button onClick={() => setFiles([])} className="text-xs text-neutral-500 hover:text-white">clear</button>
            </div>
          )}

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Shared quiet note for the Discord cards"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />

          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-500">Accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
            <span className="text-xs text-neutral-400">{accent}</span>
          </div>

          {error && <p className="text-amber-300/90 text-xs text-center">{error}</p>}

          {busy && (
            <div className="space-y-2">
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#0A84FF]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
              </div>
              <p className="text-xs text-neutral-500 text-center">{progress}%</p>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!files.length || busy}
            onClick={publish}
            className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
          >
            {busy ? 'Publishing…' : 'Publish to harbor'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <p className="text-xs text-neutral-500 text-center">Links ready — Discord embeds on every one</p>
                {results.map((r) => (
                  <div key={r.id} className="glass rounded-2xl p-4 space-y-2">
                    <p className="text-sm text-white truncate">{r.name}</p>
                    <p className="text-xs text-[#0A84FF] break-all">{r.embed}</p>
                    {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigator.clipboard.writeText(r.embed)}
                        className="text-xs px-3 py-1.5 glass rounded-full"
                      >Copy</button>
                      <button
                        onClick={() => navigate('share', r.id)}
                        className="text-xs px-3 py-1.5 bg-white/10 rounded-full"
                      >Open</button>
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
