import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, Image as ImageIcon, FileText, X } from 'lucide-react';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type CascadeItem = {
  id: string;
  file: File;
  note: string;
  preview?: string;
  shareUrl?: string;
  warning?: string;
};

export default function QuietAmberCascadePage() {
  const [items, setItems] = useState<CascadeItem[]>([]);
  const [title, setTitle] = useState('Quiet Amber Cascade');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (!arr.length) return;
    const next: CascadeItem[] = [];
    for (const file of arr) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      const warning = file.size > 25 * 1024 * 1024 ? 'Large file — may feel slow while uploading. No hard limit.' : undefined;
      next.push({ id, file, note: '', preview, warning });
    }
    setItems((prev) => [...next, ...prev]);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const shareOne = async (item: CascadeItem) => {
    setBusy(true);
    try {
      const res = await publishLocalFile(item.file, {
        caption: item.note || title,
        cardTitle: title,
        color: '#D97706',
        meta: { amberCascade: true },
      });
      if (res.ok && res.id) {
        const urls = shareUrls(res.id);
        setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, shareUrl: urls.embed } : it)));
      } else {
        alert(res.error || 'Could not publish');
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = (id: string) => {
    setItems((prev) => {
      const hit = prev.find((i) => i.id === id);
      if (hit?.preview) URL.revokeObjectURL(hit.preview);
      return prev.filter((i) => i.id !== id);
    });
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="mb-10 text-center"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent text-4xl md:text-5xl font-semibold tracking-tight text-center w-full outline-none placeholder:text-neutral-600"
            placeholder="Cascade title"
          />
          <p className="mt-3 text-neutral-400 text-sm">
            Drop local files into a refined amber cascade. Soft glowing cards fall and settle in a vertical stream with staggered Apple-style springs on frosted glass. Soft size warnings only. Every share link ships with polished Discord embeds.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative glass rounded-3xl border border-amber-500/20 p-12 text-center cursor-pointer mb-10 hover:border-amber-500/40 transition-colors"
        >
          <Upload className="mx-auto mb-4 text-amber-500" size={32} />
          <p className="text-lg">Drop files or click to add</p>
          <p className="text-xs text-neutral-500 mt-2">Large files may feel slower — no hard caps.</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        <AnimatePresence>
          <div className="flex flex-col gap-5 items-center">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.85, y: -40, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.07 }}
                className="glass rounded-2xl p-4 border border-amber-500/15 relative group backdrop-blur-md w-full max-w-md shadow-lg shadow-amber-500/5"
              >
                <button
                  onClick={() => remove(item.id)}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-white/10"
                >
                  <X size={14} />
                </button>

                {item.preview ? (
                  <img src={item.preview} alt="" className="w-full h-40 object-cover rounded-xl mb-3" />
                ) : (
                  <div className="w-full h-40 rounded-xl bg-amber-500/5 grid place-items-center mb-3">
                    {item.file.type.startsWith('image/') ? <ImageIcon className="text-amber-400" /> : <FileText className="text-amber-400" />}
                  </div>
                )}

                <div className="text-sm font-medium truncate">{item.file.name}</div>
                <div className="text-xs text-neutral-500 mb-2">
                  {(item.file.size / 1024 / 1024).toFixed(1)} MB
                  {item.warning && <span className="text-amber-400 ml-2">{item.warning}</span>}
                </div>

                <textarea
                  value={item.note}
                  onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, note: e.target.value } : it)))}
                  placeholder="Quiet amber note…"
                  className="w-full bg-white/5 rounded-lg p-2 text-xs resize-none outline-none mb-3 min-h-[50px]"
                />

                {item.shareUrl ? (
                  <a
                    href={item.shareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-center text-xs py-2 rounded-full bg-amber-500 text-black font-medium"
                  >
                    Open share link
                  </a>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() => shareOne(item)}
                    className="w-full flex items-center justify-center gap-2 text-xs py-2 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-50"
                  >
                    <Share2 size={12} /> Share
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </AnimatePresence>

        {items.length === 0 && (
          <p className="text-center text-neutral-600 text-sm mt-8">Amber cascade is empty. Drop something warm.</p>
        )}
      </div>
    </div>
  );
}
