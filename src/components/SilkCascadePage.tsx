import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface FileItem {
  file: File;
  note: string;
  id: string;
}

export default function SilkCascadePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Silk Cascade');
  const [caption, setCaption] = useState('a soft cascade of files from rankvault');
  const [color, setColor] = useState('#FF375F');
  const [items, setItems] = useState<FileItem[]>([]);
  const [sharing, setSharing] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    const newItems = files.map((file) => ({
      file,
      note: '',
      id: Math.random().toString(36).slice(2),
    }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    const newItems = files.map((file) => ({
      file,
      note: '',
      id: Math.random().toString(36).slice(2),
    }));
    setItems((prev) => [...prev, ...newItems]);
  };

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleShareAll = async () => {
    if (items.length === 0) {
      setError('drop some files first');
      return;
    }
    setSharing(true);
    setError(null);
    setResults([]);
    const shared: any[] = [];
    for (const item of items) {
      try {
        const pub = await publishLocalFile(item.file, {
          caption: item.note || caption,
          cardTitle: title,
          color,
          meta: { cascade: true, perFileNote: item.note },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          shared.push({
            name: item.file.name,
            id: pub.id,
            url: urls.embed,
            size: item.file.size,
            warn: pub.warn,
            note: item.note,
          });
        } else {
          setError(pub.error || 'one file could not be shared');
        }
      } catch (e: any) {
        setError(e?.message || 'share interrupted');
      }
    }
    setResults(shared);
    setSharing(false);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7]">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#FF375F] text-sm tracking-wide mb-3">silk cascade</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">
            cascade softly.<br />share in sequence.
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Drop multiple files. Add a quiet note to each. They land as polished Discord-ready links with staggered springs. Soft size warnings only.
          </p>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">shared title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#FF375F]/50 transition"
            />
            <label className="block text-xs text-neutral-500">shared caption</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#FF375F]/50 transition"
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-12 rounded-2xl cursor-pointer bg-transparent border border-white/10"
            />
          </motion.div>

          <motion.div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass rounded-3xl p-8 border-2 border-dashed border-white/10 hover:border-[#FF375F]/40 transition text-center cursor-pointer"
          >
            <p className="text-neutral-400 text-sm mb-4">drop files here, or</p>
            <label className="inline-block px-5 py-2.5 bg-white/10 hover:bg-white/15 rounded-full text-sm cursor-pointer transition">
              choose files
              <input type="file" multiple onChange={onFileInput} className="hidden" />
            </label>
            <p className="text-xs text-neutral-600 mt-3">no size caps. large files may slow the tab.</p>
          </motion.div>

          <AnimatePresence>
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: i * 0.04 }}
                className="glass rounded-2xl p-5 flex flex-col gap-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">{item.file.name}</p>
                    <p className="text-xs text-neutral-500">{(item.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-neutral-500 hover:text-red-400 transition"
                  >
                    remove
                  </button>
                </div>
                <input
                  value={item.note}
                  onChange={(e) => updateNote(item.id, e.target.value)}
                  placeholder="quiet note for this file (optional)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#FF375F]/40"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-3xl p-6"
          >
            <p className="text-xs text-neutral-500 mb-3">live embed preview</p>
            <div className="border-l-4 rounded-2xl p-4 bg-black/40" style={{ borderColor: color }}>
              <p className="font-medium text-sm" style={{ color }}>{title || 'Silk Cascade'}</p>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">{caption || 'a soft cascade of files from rankvault'}</p>
              <p className="text-[10px] text-neutral-600 mt-3">rankvault · Discord-ready · {items.length} file{items.length === 1 ? '' : 's'}</p>
            </div>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleShareAll}
            disabled={sharing || items.length === 0}
            className="w-full py-3.5 bg-[#FF375F] text-white rounded-full text-sm font-medium disabled:opacity-50"
          >
            {sharing ? 'cascading…' : `share ${items.length} file${items.length === 1 ? '' : 's'}`}
          </motion.button>

          {error && <p className="text-center text-sm text-red-400">{error}</p>}

          {results.length > 0 && (
            <div className="space-y-3">
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="glass rounded-2xl p-5 flex flex-col gap-2"
                >
                  <div>
                    <p className="text-sm font-medium">{r.name}</p>
                    {r.note && <p className="text-xs text-neutral-400 italic">“{r.note}”</p>}
                    <p className="text-xs text-neutral-500">{r.size} B</p>
                    {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.url)}
                    className="self-start px-4 py-2 rounded-full text-xs font-medium text-white"
                    style={{ background: color }}
                  >
                    copy share link
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => navigate('home')}
          className="mt-12 text-sm text-neutral-500 hover:text-white transition"
        >
          ← back home
        </button>
      </div>
    </div>
  );
}
