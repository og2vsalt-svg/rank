import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Dropped = {
  file: File;
  note: string;
  id: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  embed?: string;
  warn?: string | null;
  error?: string;
};

export default function QuietLumenStudioPage() {
  const [drops, setDrops] = useState<Dropped[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);

  const onFiles = useCallback((list: FileList | File[]) => {
    const next: Dropped[] = Array.from(list).map((file) => ({
      file,
      note: '',
      id: Math.random().toString(36).slice(2, 10),
      status: 'pending' as const,
    }));
    setDrops((prev) => [...next, ...prev]);
  }, []);

  async function publishAll() {
    if (!drops.length) return;
    setBusy(true);
    for (const d of drops) {
      if (d.status === 'done') continue;
      setDrops((curr) => curr.map((x) => x.id === d.id ? { ...x, status: 'uploading' } : x));
      try {
        const res = await publishLocalFile(d.file, {
          caption: d.note.trim() || sharedTitle.trim() || undefined,
          color: accent,
          cardTitle: d.file.name,
        });
        if (!res.ok) throw new Error(res.error || 'failed');
        setDrops((curr) => curr.map((x) => x.id === d.id ? {
          ...x,
          status: 'done',
          embed: res.embed,
          warn: res.warn || null,
        } : x));
      } catch (e: any) {
        setDrops((curr) => curr.map((x) => x.id === d.id ? {
          ...x,
          status: 'error',
          error: e?.message || 'error',
        } : x));
      }
    }
    setBusy(false);
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium tracking-wide mb-2">quiet lumen studio</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3">compose a living lumen.</h1>
          <p className="text-neutral-400 text-sm max-w-2xl leading-relaxed mb-10">
            Drop several local files. Each settles with its own quiet note. Shared title and accent weave them together. Staggered Apple-style springs, frosted glass, soft size warnings only. Every share link ships with a polished Discord embed. Different from the pure file vault.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            className="glass rounded-[32px] p-8 mb-8 border-2 border-dashed border-white/15 hover:border-[#0A84FF]/40 transition"
          >
            <label className="block cursor-pointer text-center">
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && onFiles(e.target.files)}
              />
              <p className="text-neutral-300 mb-2">drop files or click to choose</p>
              <p className="text-xs text-neutral-500">multiple welcome · soft size warnings only</p>
            </label>

            <div className="mt-6 flex flex-col sm:flex-row gap-4">
              <input
                value={sharedTitle}
                onChange={(e) => setSharedTitle(e.target.value)}
                placeholder="optional shared title"
                className="flex-1 rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/50 transition"
              />
              <div className="flex items-center gap-3">
                <span className="text-xs text-neutral-500">accent</span>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-12 h-10 rounded-xl bg-transparent border-0 cursor-pointer"
                />
              </div>
              <button
                onClick={publishAll}
                disabled={busy || !drops.length}
                className="rounded-full bg-white text-black px-6 py-3 text-sm font-medium disabled:opacity-40 active:scale-[0.98] transition"
              >
                {busy ? 'settling…' : 'publish all'}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {drops.map((d, i) => (
              <motion.div
                key={d.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 160, damping: 22, delay: i * 0.04 }}
                className="glass rounded-3xl p-5 mb-4 flex flex-col sm:flex-row gap-4 items-start"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{d.file.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{(d.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={d.note}
                    onChange={(e) => setDrops((curr) => curr.map((x) => x.id === d.id ? { ...x, note: e.target.value } : x))}
                    placeholder="quiet note for this file"
                    className="mt-3 w-full rounded-xl bg-black/20 border border-white/5 px-3 py-2 text-sm outline-none focus:border-[#0A84FF]/40"
                  />
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  {d.status === 'uploading' && <span className="text-xs text-neutral-400">uploading…</span>}
                  {d.status === 'done' && d.embed && (
                    <a href={d.embed} target="_blank" rel="noreferrer" className="text-xs text-[#64d2ff] hover:underline">
                      open share
                    </a>
                  )}
                  {d.status === 'error' && <span className="text-xs text-red-400">{d.error}</span>}
                  {d.warn && <span className="text-xs text-amber-300">large · may feel slow</span>}
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: accent, opacity: d.status === 'done' ? 1 : 0.4 }}
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {drops.length === 0 && (
            <p className="text-center text-neutral-500 text-sm mt-8">the studio is quiet. drop the first files.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
