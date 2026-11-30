import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PrismCollectionPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Quiet Collection');
  const [caption, setCaption] = useState('A living set of files, shared as one.');
  const [color, setColor] = useState('#0A84FF');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [items, setItems] = useState<{ name: string; id: string; url: string; size: number; warn?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    setError(null);
    setProgress(0);
    const newItems: typeof items = [];

    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(Math.round(((i + 0.3) / list.length) * 100));
      try {
        const pub = await publishLocalFile(file, {
          caption: caption || title,
          cardTitle: `${title} — ${file.name}`,
          color,
          meta: { collection: true, collectionTitle: title },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newItems.push({
            name: file.name,
            id: pub.id,
            url: urls.embed,
            size: file.size,
            warn: pub.warn || undefined,
          });
        } else {
          setError(pub.error || `Failed to upload ${file.name}`);
        }
      } catch (e: any) {
        setError(e?.message || 'Upload error');
      }
      setProgress(Math.round(((i + 1) / list.length) * 100));
    }

    if (newItems.length) {
      try {
        const master = await publishLocalFile(
          new File([JSON.stringify(newItems.map(it => ({ id: it.id, name: it.name })))], 'collection.json', { type: 'application/json' }),
          {
            caption: caption,
            cardTitle: title,
            color,
            meta: { isCollection: true, items: newItems.map(it => it.id), collectionTitle: title },
          }
        );
        if (master.ok && master.id) {
          setCollectionId(master.id);
        }
      } catch {}
    }

    setItems(prev => [...newItems, ...prev]);
    setUploading(false);
    setProgress(100);
  }, [title, caption, color]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  const collectionUrl = collectionId ? shareUrls(collectionId).embed : null;

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-4">Prism Collection</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Shape a shared title, caption, and accent, then drop one or many local files. They settle into a living collection with staggered Apple-style springs. One master link for the set, plus individual Discord-ready links. Soft size warnings only — no hard limits, no boosting. Prior desks remain untouched.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div className="space-y-4">
            <label className="block text-sm text-neutral-400">Title</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#0A84FF]/50 transition"
              placeholder="Collection title"
            />
            <label className="block text-sm text-neutral-400">Caption</label>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#0A84FF]/50 transition resize-none"
              placeholder="A short note for the Discord embed"
            />
            <label className="block text-sm text-neutral-400">Accent</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={e => setColor(e.target.value)}
                className="w-12 h-12 rounded-xl border-0 cursor-pointer"
              />
              <span className="text-sm text-neutral-500">{color}</span>
            </div>
          </div>

          <div
            onDrop={onDrop}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => inputRef.current?.click()}
            className={`relative rounded-3xl border-2 border-dashed transition-all duration-300 min-h-[280px] flex flex-col items-center justify-center cursor-pointer ${
              dragging ? 'border-[#0A84FF] bg-[#0A84FF]/10' : 'border-white/15 bg-white/5 hover:border-white/30'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={e => e.target.files && handleFiles(e.target.files)}
            />
            <AnimatePresence mode="wait">
              {uploading ? (
                <motion.div key="up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center px-6">
                  <div className="text-sm text-neutral-400 mb-2">settling… {progress}%</div>
                  <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-[#0A84FF]" style={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 100 }} />
                  </div>
                </motion.div>
              ) : (
                <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center px-6">
                  <div className="text-2xl mb-2">✦</div>
                  <div className="text-neutral-300">Drop files or click to select</div>
                  <div className="text-xs text-neutral-500 mt-2">Soft warnings only for large files</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {error && (
          <div className="mb-6 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3">{error}</div>
        )}

        {collectionUrl && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 glass rounded-3xl p-6 text-center"
          >
            <div className="text-sm text-neutral-400 mb-2">Collection link</div>
            <a href={collectionUrl} target="_blank" rel="noreferrer" className="text-[#0A84FF] hover:underline break-all">{collectionUrl}</a>
            <div className="text-xs text-neutral-500 mt-2">Polished Discord embed ready</div>
          </motion.div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {items.map((it, idx) => (
              <motion.div
                key={it.id}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.05 }}
                className="glass rounded-2xl p-4"
              >
                <div className="text-sm font-medium truncate">{it.name}</div>
                <div className="text-xs text-neutral-500 mt-1">{prettySize(it.size)}</div>
                {it.warn && <div className="text-xs text-amber-400 mt-1">{it.warn}</div>}
                <a href={it.url} target="_blank" rel="noreferrer" className="mt-3 block text-xs text-[#0A84FF] hover:underline truncate">{it.url}</a>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
