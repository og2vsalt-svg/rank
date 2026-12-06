import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function FrostedAtelierPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [warn, setWarn] = useState('');

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky files — may feel slow while uploading. no hard limit.' : '');
    setFiles((prev) => [...prev, ...list]);
  }, []);

  const shareAll = async () => {
    if (!files.length) return;
    setBusy(true);
    const outs: { id: string; name: string; embed: string }[] = [];
    for (const file of files) {
      const note = notes[file.name] || '';
      const res = await publishLocalFile(file, {
        caption: note,
        color: accent,
        cardTitle: file.name,
      });
      if (res.ok && res.id) {
        outs.push({ id: res.id, name: file.name, embed: shareUrls(res.id).embed });
      }
    }
    setResults(outs);
    setFiles([]);
    setNotes({});
    setBusy(false);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">frosted atelier</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Drop. Note. Share.</h1>
          <p className="text-neutral-400 mt-3 max-w-lg mx-auto">
            Multi-file studio with staggered Apple springs. Soft size warnings only. Every link ships with polished Discord embeds.
          </p>
        </motion.div>

        <div className="glass rounded-[42px] p-8 md:p-12 border border-white/5 text-center mb-8">
          <p className="text-sm text-neutral-300 mb-4">Drop files here</p>
          <div
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 transition hover:border-[#0A84FF]/40"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
          >
            <p className="text-neutral-500">or click to browse</p>
            <input
              type="file"
              multiple
              className="hidden"
              id="filepick"
              onChange={(e) => {
                const list = Array.from(e.target.files || []);
                setFiles((prev) => [...prev, ...list]);
              }}
            />
            <label htmlFor="filepick" className="mt-4 inline-block px-6 py-2.5 bg-[#0A84FF] text-white rounded-full text-sm cursor-pointer">
              Choose files
            </label>
          </div>
          {warn && <p className="text-xs text-amber-300/80 mt-4">{warn}</p>}

          <div className="mt-6 flex items-center justify-center gap-3">
            <label className="text-xs text-neutral-400">accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border-0 cursor-pointer"
            />
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 180, damping: 22 }}
                className="mt-4 glass rounded-2xl p-4 text-left flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl grid place-items-center text-xs" style={{ background: accent }}>
                  {f.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{pretty(f.size)}</p>
                  <input
                    placeholder="quiet note"
                    value={notes[f.name] || ''}
                    onChange={(e) => setNotes((n) => ({ ...n, [f.name]: e.target.value }))}
                    className="mt-1 w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {files.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={shareAll}
              className="mt-6 px-8 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'sharing…' : `Share ${files.length} file${files.length > 1 ? 's' : ''}`}
            </motion.button>
          )}
        </div>

        {results.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm text-neutral-400">Ready links (Discord embeds included)</p>
            {results.map((r) => (
              <div key={r.id} className="glass rounded-2xl p-4 flex items-center justify-between">
                <p className="text-sm text-white truncate">{r.name}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(r.embed)}
                  className="text-xs px-3 py-1.5 rounded-full glass text-white"
                >
                  copy
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
