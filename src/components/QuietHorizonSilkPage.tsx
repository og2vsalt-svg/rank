import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

interface SilkFile {
  id: string;
  name: string;
  size: number;
  note: string;
  link?: string;
  status: 'weaving' | 'ready' | 'error';
}

export default function QuietHorizonSilkPage() {
  const [files, setFiles] = useState<SilkFile[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [warning, setWarning] = useState('');
  const [busy, setBusy] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    addFiles(dropped);
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
  };

  const addFiles = (newFiles: File[]) => {
    const totalSize = newFiles.reduce((sum, f) => sum + f.size, 0);
    setWarning(totalSize > 25 * 1024 * 1024 ? 'Large silk. Weaving may feel slow — never refused. Soft warning only.' : '');
    const items: SilkFile[] = newFiles.map((f, i) => ({
      id: Date.now() + '-' + i,
      name: f.name,
      size: f.size,
      note: '',
      status: 'weaving',
    }));
    setFiles((prev) => [...prev, ...items]);
    items.forEach((item, idx) => {
      setTimeout(() => publishOne(item, newFiles[idx]), idx * 220);
    });
  };

  const publishOne = async (item: SilkFile, file: File) => {
    try {
      const res = await publishLocalFile(file, {
        caption: item.note || sharedNote || sharedTitle || 'Quiet Horizon Silk',
        author: 'quiethorizonsilk',
        cardTitle: sharedTitle || file.name,
        color: accent,
        meta: { silk: true, horizon: true },
      });
      if (res.ok && res.id) {
        const u = shareUrls(res.id);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, link: u.embed, status: 'ready' } : f
          )
        );
      } else {
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: 'error' } : f))
        );
      }
    } catch {
      setFiles((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: 'error' } : f))
      );
    }
  };

  const updateNote = (id: string, note: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, note } : f)));
  };

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {}
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <p className="text-[#BF5AF2] text-sm font-medium tracking-wide mb-3">quiet horizon silk</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">weave files along a quiet silk horizon.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Drop local files. They settle as soft silk folds along a living horizon. Staggered Apple-style springs on frosted glass. Per-file quiet notes, shared title and accent. Soft size warnings only. Every link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="glass rounded-[2rem] border-2 border-dashed border-white/10 p-12 text-center mb-8 hover:border-[#BF5AF2]/40 transition-all duration-300"
        >
          <p className="text-white text-lg mb-2">drop files to weave the silk</p>
          <p className="text-xs text-neutral-500 mb-6">or click to choose several</p>
          <label className="inline-block px-7 py-3.5 rounded-full bg-white/10 text-sm cursor-pointer hover:bg-white/15 active:scale-[0.98] transition">
            choose files
            <input type="file" multiple className="hidden" onChange={onSelect} />
          </label>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="shared title for the horizon (optional)"
            className="w-full px-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#BF5AF2]/50 transition"
          />
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="shared quiet note (optional)"
            className="w-full px-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#BF5AF2]/50 transition"
          />
        </div>

        <div className="flex items-center gap-3 mb-8 justify-center">
          <span className="text-xs text-neutral-500">silk accent</span>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-8 rounded-lg bg-transparent border-0 cursor-pointer" />
        </div>

        {warning && (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-amber-300 text-sm text-center mb-8">
            {warning}
          </motion.p>
        )}

        <div className="overflow-x-auto pb-4 no-scrollbar">
          <div className="flex gap-5 min-w-max px-2">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, x: 40, scale: 0.85 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18, delay: i * 0.04 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="glass rounded-3xl p-6 w-72 flex-shrink-0 relative"
                >
                  <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: accent }} />
                  <p className="text-white text-sm font-medium truncate mb-1">{f.name}</p>
                  <p className="text-xs text-neutral-500 mb-4">{(f.size / 1024 / 1024).toFixed(2)} MB</p>
                  <input
                    value={f.note}
                    onChange={(e) => updateNote(f.id, e.target.value)}
                    placeholder="quiet silk note"
                    className="w-full mb-4 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs outline-none focus:border-white/20"
                  />
                  {f.status === 'weaving' && (
                    <p className="text-xs" style={{ color: accent }}>weaving into the silk…</p>
                  )}
                  {f.status === 'ready' && f.link && (
                    <button
                      onClick={() => copyLink(f.link!)}
                      className="text-xs hover:underline"
                      style={{ color: accent }}
                    >
                      copy share link
                    </button>
                  )}
                  {f.status === 'error' && <p className="text-xs text-red-400">could not weave</p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {files.length === 0 && (
          <p className="text-center text-neutral-600 text-sm mt-10">the horizon is still. drop files to begin the silk.</p>
        )}
      </div>
    </div>
  );
}
