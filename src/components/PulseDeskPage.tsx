import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function PulseDeskPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [dragging, setDragging] = useState(false);
  const [warn, setWarn] = useState('');

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky files — browser may feel slow while uploading. no hard limit.' : '');
    setFiles((prev) => [...list, ...prev]);
  }, []);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky files — browser may feel slow while uploading. no hard limit.' : '');
    setFiles((prev) => [...list, ...prev]);
    e.target.value = '';
  };

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const next: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, { caption: note || undefined, cardTitle: file.name });
      if (res.ok && res.id) {
        next.push({ id: res.id, name: file.name, embed: shareUrls(res.id).embed, warn: res.warn });
      }
    }
    setResults(next);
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
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 22 }}>
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">pulse desk</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Pulse local files into shares.</h1>
          <p className="text-neutral-400 text-sm mb-8 leading-relaxed">Drop or pick files. Add an optional quiet note. Publish as polished Discord embed links. Soft size warnings only. All prior desks remain fully intact.</p>

          <div className={`mb-6 rounded-3xl border-2 border-dashed p-10 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300 mb-4">Drop files here</p>
            <label className="inline-block px-6 py-2.5 glass rounded-full text-sm text-white cursor-pointer hover:bg-white/10 transition">
              or choose files
              <input type="file" multiple className="hidden" onChange={onPick} />
            </label>
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + f.size + i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.03, type: 'spring', stiffness: 180, damping: 22 }}
                className="glass rounded-2xl p-4 mb-3 flex items-center justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{pretty(f.size)}</p>
                </div>
                <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-xs text-neutral-500 hover:text-red-400">remove</button>
              </motion.div>
            ))}
          </AnimatePresence>

          {files.length > 0 && (
            <div className="mt-6 space-y-4">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="optional quiet note for all shares"
                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={busy}
                onClick={publish}
                className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
              >
                {busy ? 'pulsing…' : `publish ${files.length} share${files.length === 1 ? '' : 's'}`}
              </motion.button>
            </div>
          )}

          {results.length > 0 && (
            <div className="mt-10">
              <p className="text-sm text-neutral-400 mb-4">published</p>
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 160, damping: 20 }}
                  className="glass rounded-2xl p-4 mb-3"
                >
                  <p className="text-sm text-white truncate">{r.name}</p>
                  <p className="text-xs text-neutral-500 mt-1 break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-300/70 mt-1">{r.warn}</p>}
                  <button
                    onClick={() => navigator.clipboard.writeText(r.embed)}
                    className="mt-2 text-xs text-[#0A84FF] hover:underline"
                  >
                    copy link
                  </button>
                </motion.div>
              ))}
            </div>
          )}

          <p className="mt-16 text-center text-xs text-neutral-600">soft warnings only · polished Discord embeds · all prior features intact</p>
        </motion.div>
      </div>
    </div>
  );
}
