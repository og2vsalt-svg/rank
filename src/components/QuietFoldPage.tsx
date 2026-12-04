import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietFoldPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [warn, setWarn] = useState('');
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drop — may feel slow while folding. no hard limit.' : '');
    setFiles((prev) => [...prev, ...list]);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const out: { id: string; name: string; embed: string }[] = [];
    for (const file of files) {
      const res = await publishLocalFile(file, { caption: note, author: 'quiet fold' });
      if (res.ok && res.id) {
        out.push({ id: res.id, name: file.name, embed: shareUrls(res.id).embed });
      }
    }
    setResults(out);
    setFiles([]);
    setBusy(false);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 20 }}>
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">quiet fold</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">Files fold into a quiet volume.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">Drop local files. They settle as pages of a living volume with soft page-turn springs. Shared note. Soft size warnings only. Polished Discord embeds on every link. A different desk from the vault.</p>

          <div className={`mb-6 rounded-3xl border-2 border-dashed p-10 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300">Drop files to fold them in</p>
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Shared quiet note for the volume"
            className="w-full mb-6 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, rotateY: -90, scale: 0.9 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 100, damping: 15, delay: i * 0.06 }}
                  className="glass rounded-2xl p-4 aspect-[3/4] flex flex-col justify-end"
                  style={{ perspective: 800 }}
                >
                  <p className="text-xs text-white truncate">{f.name}</p>
                  <p className="text-[10px] text-neutral-500">{pretty(f.size)}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!files.length || busy}
            onClick={publish}
            className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'folding…' : 'publish volume'}
          </motion.button>

          {results.length > 0 && (
            <div className="mt-8 space-y-3">
              {results.map((r) => (
                <div key={r.id} className="glass rounded-2xl p-4 flex items-center justify-between">
                  <p className="text-sm text-white truncate">{r.name}</p>
                  <button onClick={() => navigator.clipboard.writeText(r.embed)} className="text-xs px-3 py-1.5 rounded-full bg-white/10">copy</button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
