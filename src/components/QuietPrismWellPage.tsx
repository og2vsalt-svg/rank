import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

interface WellFile {
  id: string;
  name: string;
  size: number;
  note: string;
  link?: string;
  status: 'settling' | 'ready' | 'error';
}

export default function QuietPrismWellPage() {
  const [files, setFiles] = useState<WellFile[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [warning, setWarning] = useState('');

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
    setWarning(totalSize > 25 * 1024 * 1024 ? 'Deep well. Settling may feel slow — never refused. Soft warning only.' : '');
    const items: WellFile[] = newFiles.map((f, i) => ({
      id: Date.now() + '-' + i,
      name: f.name,
      size: f.size,
      note: '',
      status: 'settling',
    }));
    setFiles((prev) => [...prev, ...items]);
    items.forEach((item, idx) => {
      setTimeout(() => publishOne(item, newFiles[idx]), idx * 280);
    });
  };

  const publishOne = async (item: WellFile, file: File) => {
    try {
      const res = await publishLocalFile(file, {
        caption: item.note || sharedNote || sharedTitle || 'Quiet Prism Well',
        author: 'quietprismwell',
        cardTitle: sharedTitle || file.name,
        color: accent,
        meta: { prism: true, well: true },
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
          <p className="text-[#5AC8FA] text-sm font-medium tracking-wide mb-3">quiet prism well</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">drop files into a living prism well.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Local files settle as quiet prisms in a deep well. Concentric ripples, staggered Apple-style springs on frosted glass. Per-prism notes, shared title and cool accent. Soft size warnings only. Every link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="glass rounded-[2rem] border-2 border-dashed border-white/10 p-12 text-center mb-8 hover:border-[#5AC8FA]/40 transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: `radial-gradient(circle at center, ${accent}22, transparent 70%)` }} />
          <p className="text-white text-lg mb-2 relative">drop files to settle the well</p>
          <p className="text-xs text-neutral-500 mb-6 relative">or click to choose several</p>
          <label className="inline-block px-7 py-3.5 rounded-full bg-white/10 text-sm cursor-pointer hover:bg-white/15 active:scale-[0.98] transition relative">
            choose files
            <input type="file" multiple className="hidden" onChange={onSelect} />
          </label>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="shared title for the well (optional)"
            className="w-full px-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#5AC8FA]/50 transition"
          />
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="shared quiet note (optional)"
            className="w-full px-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#5AC8FA]/50 transition"
          />
        </div>

        <div className="flex items-center gap-3 mb-8 justify-center">
          <span className="text-xs text-neutral-500">prism accent</span>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-8 rounded-lg bg-transparent border-0 cursor-pointer" />
        </div>

        {warning && (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-amber-300 text-sm text-center mb-8">
            {warning}
          </motion.p>
        )}

        <div className="relative max-w-2xl mx-auto">
          <div className="absolute inset-0 rounded-full opacity-10 blur-3xl" style={{ background: accent }} />
          <div className="relative space-y-4">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.05 }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  className="glass rounded-3xl p-6 relative"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-3xl" style={{ background: accent }} />
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium truncate mb-1">{f.name}</p>
                      <p className="text-xs text-neutral-500 mb-3">{(f.size / 1024 / 1024).toFixed(2)} MB</p>
                      <input
                        value={f.note}
                        onChange={(e) => updateNote(f.id, e.target.value)}
                        placeholder="quiet prism note"
                        className="w-full mb-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs outline-none focus:border-white/20"
                      />
                    </div>
                    <div className="text-right shrink-0">
                      {f.status === 'settling' && (
                        <p className="text-xs" style={{ color: accent }}>settling…</p>
                      )}
                      {f.status === 'ready' && f.link && (
                        <button
                          onClick={() => copyLink(f.link!)}
                          className="text-xs hover:underline"
                          style={{ color: accent }}
                        >
                          copy link
                        </button>
                      )}
                      {f.status === 'error' && <p className="text-xs text-red-400">could not settle</p>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {files.length === 0 && (
          <p className="text-center text-neutral-600 text-sm mt-10">the well is still. drop files to watch them settle.</p>
        )}
      </div>
    </div>
  );
}
