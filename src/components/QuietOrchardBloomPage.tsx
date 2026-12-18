import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, Image as ImageIcon, FileText, X } from 'lucide-react';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type OrchardItem = {
  id: string;
  file: File;
  note: string;
  preview?: string;
  shareUrl?: string;
  warning?: string;
};

export default function QuietOrchardBloomPage() {
  const [items, setItems] = useState<OrchardItem[]>([]);
  const [title, setTitle] = useState('Quiet Orchard Bloom');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (!arr.length) return;
    const next: OrchardItem[] = [];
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

  const shareOne = async (item: OrchardItem) => {
    setBusy(true);
    try {
      const res = await publishLocalFile(item.file, {
        caption: item.note || title,
        cardTitle: title,
        color: '#5C8A6B',
        meta: { orchardBloom: true },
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
    <div className="min-h-screen bg-gradient-to-b from-[#0a1210] via-[#101c18] to-[#0a1210] text-white overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="mb-12 text-center"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent text-4xl md:text-6xl font-light tracking-tight text-center w-full outline-none placeholder:text-neutral-700"
            placeholder="Orchard title"
          />
          <p className="mt-4 text-neutral-400 text-sm max-w-md mx-auto">
            Soft blooming orchard. Drop local files. Soft size warnings only. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative glass rounded-3xl border border-white/10 p-16 text-center cursor-pointer mb-12 hover:border-white/25 transition-all duration-300 backdrop-blur-xl"
        >
          <Upload className="mx-auto mb-5 text-[#5C8A6B]" size={36} />
          <p className="text-xl font-light">Drop into the quiet orchard</p>
          <p className="text-xs text-neutral-500 mt-3">Large files may feel slower — never hard limits.</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        <AnimatePresence>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.7, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 140, damping: 16, delay: i * 0.07 }}
                className="glass rounded-3xl p-6 border border-white/8 relative group backdrop-blur-md hover:border-[#5C8A6B]/40 transition-colors"
              >
                <button
                  onClick={() => remove(item.id)}
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full hover:bg-white/10"
                >
                  <X size={16} />
                </button>

                <div className="flex flex-col gap-4">
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-full h-40 object-cover rounded-2xl" />
                  ) : (
                    <div className="w-full h-40 rounded-2xl bg-white/5 grid place-items-center">
                      {item.file.type.startsWith('image/') ? <ImageIcon /> : <FileText />}
                    </div>
                  )}

                  <div>
                    <div className="text-base font-medium truncate">{item.file.name}</div>
                    <div className="text-xs text-neutral-500 mt-1 mb-3">
                      {(item.file.size / 1024 / 1024).toFixed(1)} MB
                      {item.warning && <span className="text-amber-400 ml-2">{item.warning}</span>}
                    </div>

                    <textarea
                      value={item.note}
                      onChange={(e) => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, note: e.target.value } : it)))}
                      placeholder="Quiet bloom note…"
                      className="w-full bg-white/5 rounded-xl p-3 text-sm resize-none outline-none mb-4 min-h-[60px]"
                    />

                    {item.shareUrl ? (
                      <a
                        href={item.shareUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-center text-sm py-2.5 px-6 rounded-full bg-[#5C8A6B] text-white font-medium hover:bg-[#6da07e] transition-colors"
                      >
                        Open share link
                      </a>
                    ) : (
                      <button
                        disabled={busy}
                        onClick={() => shareOne(item)}
                        className="flex items-center gap-2 text-sm py-2.5 px-6 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-50 transition-colors"
                      >
                        <Share2 size={14} /> Share
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>

        {items.length === 0 && (
          <p className="text-center text-neutral-600 text-sm mt-12">Orchard is quiet. Drop something to bloom.</p>
        )}
      </div>
    </div>
  );
}
