import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietLumenTidePage() {
  const [files, setFiles] = useState<Array<{ id: string; name: string; size: number; url?: string; embed?: string; note: string; warn?: string | null }>>([]);
  const [title, setTitle] = useState('Quiet tide');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    setBusy(true);
    const newOnes = [];
    for (const file of Array.from(list)) {
      const warn = file.size > 40 * 1024 * 1024 ? 'large — may feel slow. no hard limit.' : null;
      const res = await publishLocalFile(file, { caption: '', cardTitle: title, color: '#5AC8FA' });
      if (res.ok && res.id) {
        const urls = shareUrls(res.id);
        newOnes.push({
          id: res.id,
          name: file.name,
          size: file.size,
          url: res.url,
          embed: urls.embed,
          note: '',
          warn: res.warn || warn,
        });
      }
    }
    setFiles((prev) => [...newOnes, ...prev]);
    setBusy(false);
  }, [title]);

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 22 }}>
          <p className="text-[#5AC8FA] text-sm tracking-wide mb-2">quiet lumen tide</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Drop into the tide.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-xl leading-relaxed">
            Local files settle into a living horizontal tide of frosted glass cards with soft Apple-style springs.
            Shared title, per-card quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title"
            className="mb-6 w-full max-w-md bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
          />

          <div className={`mb-8 rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#5AC8FA] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300">{busy ? 'settling…' : 'Drop files anywhere on this page'}</p>
          </div>

          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              <AnimatePresence>
                {files.map((f, i) => (
                  <motion.div
                    key={f.id}
                    layout
                    initial={{ opacity: 0, x: 40, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.04, type: 'spring', stiffness: 160, damping: 22 }}
                    className="glass w-64 shrink-0 rounded-3xl p-5 flex flex-col gap-3"
                  >
                    <div className="h-32 rounded-2xl bg-white/5 grid place-items-center text-xs text-neutral-500">
                      {f.name.split('.').pop()?.slice(0, 4) || 'file'}
                    </div>
                    <p className="text-sm font-medium text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{pretty(f.size)}</p>
                    {f.warn && <p className="text-xs text-amber-300/70">{f.warn}</p>}
                    <input
                      value={f.note}
                      onChange={(e) => setFiles((prev) => prev.map((x) => x.id === f.id ? { ...x, note: e.target.value } : x))}
                      placeholder="quiet note"
                      className="bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none"
                    />
                    {f.embed && (
                      <button
                        onClick={() => navigator.clipboard.writeText(f.embed!)}
                        className="text-xs px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black font-medium"
                      >
                        copy share
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {!files.length && !busy && (
            <p className="text-center text-neutral-500 text-sm mt-8">tide is quiet. drop a file to begin.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
