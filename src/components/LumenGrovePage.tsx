import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

interface GroveFile {
  id: string;
  name: string;
  size: number;
  note: string;
  link?: string;
  status: 'growing' | 'ready' | 'error';
}

export default function LumenGrovePage() {
  const [files, setFiles] = useState<GroveFile[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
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
    setWarning(totalSize > 20 * 1024 * 1024 ? 'Large grove. Planting may feel slow — never refused.' : '');
    const items: GroveFile[] = newFiles.map((f, i) => ({
      id: Date.now() + '-' + i,
      name: f.name,
      size: f.size,
      note: '',
      status: 'growing',
    }));
    setFiles((prev) => [...prev, ...items]);
    // Auto-publish with delay for staggered growth
    items.forEach((item, idx) => {
      setTimeout(() => publishOne(item, newFiles[idx]), idx * 280);
    });
  };

  const publishOne = async (item: GroveFile, file: File) => {
    try {
      const res = await publishLocalFile(file, {
        caption: item.note || sharedTitle || 'Lumen Grove',
        author: 'lumengrove',
        cardTitle: sharedTitle || file.name,
        color: '#34C759',
        meta: { grove: true },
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
      <div className="pt-28 pb-20 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[#34C759] text-sm font-medium tracking-wide mb-3">lumen grove</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">plant files. watch them grow.</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">
            Drop local files into a living grove. They sprout with staggered Apple-style springs. Attach a quiet note to each. Soft size warnings only. Every link ships with a polished Discord embed. Different from the pure file vault.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="glass rounded-3xl border-2 border-dashed border-white/10 p-10 text-center mb-8 hover:border-[#34C759]/40 transition-colors"
        >
          <p className="text-white mb-2">drop files here to plant</p>
          <p className="text-xs text-neutral-500 mb-4">or click to choose</p>
          <label className="inline-block px-6 py-3 rounded-full bg-white/10 text-sm cursor-pointer hover:bg-white/15 active:scale-95 transition">
            choose files
            <input type="file" multiple className="hidden" onChange={onSelect} />
          </label>
        </div>

        <input
          value={sharedTitle}
          onChange={(e) => setSharedTitle(e.target.value)}
          placeholder="shared title for the grove (optional)"
          className="w-full mb-6 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#34C759]/50"
        />

        {warning && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-300 text-sm text-center mb-6">
            {warning}
          </motion.p>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, scale: 0.6, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.05 }}
                className="glass rounded-3xl p-5 relative overflow-hidden"
              >
                <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#34C759]/0 via-[#34C759] to-[#34C759]/0 opacity-60" />
                <p className="text-white text-sm font-medium truncate mb-1">{f.name}</p>
                <p className="text-xs text-neutral-500 mb-3">{(f.size / 1024).toFixed(1)} kb</p>
                <input
                  value={f.note}
                  onChange={(e) => updateNote(f.id, e.target.value)}
                  placeholder="quiet note"
                  className="w-full mb-3 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
                />
                {f.status === 'growing' && <p className="text-xs text-[#34C759]">sprouting…</p>}
                {f.status === 'ready' && f.link && (
                  <button
                    onClick={() => copyLink(f.link!)}
                    className="text-xs text-[#34C759] hover:underline"
                  >
                    copy share link
                  </button>
                )}
                {f.status === 'error' && <p className="text-xs text-red-400">could not plant</p>}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length === 0 && (
          <p className="text-center text-neutral-600 text-sm mt-8">the grove is empty. drop something.</p>
        )}
      </div>
    </div>
  );
}
