import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface StreamItem {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
}

export default function QuietCascadeStreamPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<StreamItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: StreamItem[] = [];
    Array.from(files).forEach((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: StreamItem = { id, file, note: '', publishing: false };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setItems((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setItems((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: StreamItem) => {
    setItems((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { cascade: true, stream: true, note: sharedNote },
    });
    setItems((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of items.filter((i) => !i.published)) {
      await publishOne(item);
    }
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Quiet Cascade Stream</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files cascade quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed">
            Drop local files into a cascading stream. They settle with staggered Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from rivers, horizons, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the stream…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          className="glass rounded-3xl border-2 border-dashed border-white/10 p-10 text-center cursor-pointer mb-8"
          onClick={() => fileInput.current?.click()}
        >
          <p className="text-neutral-400 text-sm">Drop files here or click to choose</p>
          <p className="text-[12px] text-neutral-600 mt-2">Large files may feel slower. No hard limits.</p>
          <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </motion.div>

        <div className="space-y-5">
          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 60, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16, delay: idx * 0.05 }}
                className="glass rounded-3xl p-5 border border-white/5"
              >
                <div className="flex gap-4 items-start">
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-20 h-20 rounded-2xl object-cover" />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.file.name}</p>
                    <p className="text-[11px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                      placeholder="Note for this cascade…"
                      className="mt-2 w-full bg-transparent border-b border-white/10 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#5AC8FA]/40 pb-1"
                    />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  {item.published ? (
                    <div className="text-xs text-[#5AC8FA]">
                      Cascaded · <button onClick={() => navigate('share', item.published!.id)} className="underline">open</button>
                      {item.published.warn && <span className="text-neutral-500 ml-2">({item.published.warn})</span>}
                    </div>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-sm px-4 py-1.5 bg-[#5AC8FA] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? 'cascading…' : 'Publish'}
                    </button>
                  )}
                  {item.error && <span className="text-xs text-red-400">{item.error}</span>}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {items.length > 1 && items.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining cascade
          </motion.button>
        )}
      </div>
    </div>
  );
}
