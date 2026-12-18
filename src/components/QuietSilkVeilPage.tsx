import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, Image as ImageIcon, FileText, X } from 'lucide-react';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type VeilItem = {
  id: string;
  file: File;
  note: string;
  preview?: string;
  shareUrl?: string;
  warning?: string;
};

export default function QuietSilkVeilPage() {
  const [items, setItems] = useState<VeilItem[]>([]);
  const [title, setTitle] = useState('Quiet Silk Veil');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (!arr.length) return;
    const next: VeilItem[] = [];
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

  const shareOne = async (item: VeilItem) => {
    setBusy(true);
    try {
      const res = await publishLocalFile(item.file, {
        caption: item.note || title,
        cardTitle: title,
        color: '#A8C0D0',
        meta: { silkVeil: true },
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
      <div className="max-w-5xl mx-auto px-6 py-16">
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
            placeholder="Veil title"
          />
          <p className="mt-3 text-neutral-400 text-sm">
            Drop local files into a refined silk veil. Soft draping panels with staggered Apple-style springs on frosted glass. Soft size warnings only. Every share link ships with polished Discord embeds.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative glass rounded-3xl border border-white/10 p-12 text-center cursor-pointer mb-10 hover:border-white/20 transition-colors"
        >
          <Upload className="mx-auto mb-4 text-[#A8C0D0]" size={32} />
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.88, y: 30, rotateX: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.05 }}
                className="glass rounded-2xl p-4 border border-white/8 relative group backdrop-blur-md"
              >
                <button
                  onClick={() => remove(item.id)}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-white/10"
                >
                  <X size={14} />
                </button>

                {item.preview ? (
                  <img src={item.preview} alt="" className="w-full h-36 object-cover rounded-xl mb-3" />
                ) : (
                  <div className="w-full h-36 rounded-xl bg-white/5 grid place-items-center mb-3">
                    {item.file.type.startsWith('image/') ? <ImageIcon /> : <FileText />}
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
                  placeholder="Quiet silk note…"
                  className="w-full bg-white/5 rounded-lg p-2 text-xs resize-none outline-none mb-3 min-h-[50px]"
                />

                {item.shareUrl ? (
                  <a
                    href={item.shareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-center text-xs py-2 rounded-full bg-[#A8C0D0] text-black font-medium"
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
          <p className="text-center text-neutral-600 text-sm mt-8">Silk veil is empty. Drop something quiet.</p>
        )}
      </div>
    </div>
  );
}
