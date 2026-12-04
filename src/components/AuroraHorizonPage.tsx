import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function AuroraHorizonPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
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
    setWarn(big ? 'chunky drop — may feel slow while reading. no hard limit.' : '');
    setFiles((prev) => [...prev, ...list]);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const out: { id: string; name: string; embed: string }[] = [];
    for (const file of files) {
      const res = await publishLocalFile(file, { caption, color: accent, author: 'aurora horizon' });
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
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 20 }}>
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">aurora horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">Files settle on a living horizon.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">Drop local files. They cascade in with soft aurora glows and Apple-style springs. Shared caption. Soft size warnings only. Every link ships with a polished Discord embed. Prior desks remain untouched.</p>

          <div className={`mb-6 rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300">Drop files here to add them to the horizon</p>
            {files.length > 0 && <p className="text-xs text-neutral-500 mt-2">{files.length} file{files.length > 1 ? 's' : ''} ready</p>}
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared quiet caption"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
          </div>

          <div className="relative h-48 mb-8 overflow-hidden rounded-3xl glass">
            <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, y: -40, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.08 }}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2"
                  style={{ left: `${20 + (i % 5) * 15}%`, bottom: `${20 + Math.floor(i / 5) * 30}px` }}
                >
                  <div className="glass px-3 py-1.5 rounded-full text-xs text-white shadow-lg" style={{ borderColor: accent }}>
                    {f.name.slice(0, 16)}{f.name.length > 16 ? '…' : ''} · {pretty(f.size)}
                  </div>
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
            {busy ? 'settling…' : 'publish horizon'}
          </motion.button>

          {results.length > 0 && (
            <div className="mt-8 space-y-3">
              <p className="text-xs text-neutral-500">published</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-2xl p-4 flex items-center justify-between">
                  <p className="text-sm text-white truncate">{r.name}</p>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.embed)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/10 text-white"
                  >
                    copy link
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
