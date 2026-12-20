import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type BloomItem = {
  id: string;
  name: string;
  size: number;
  type: string;
  note: string;
  preview?: string;
  url?: string;
  embed?: string;
  warn?: string | null;
  published?: boolean;
};

export default function QuietAuroraBloomPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<BloomItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      items.forEach((it) => {
        if (it.preview) URL.revokeObjectURL(it.preview);
      });
    };
  }, [items]);

  const onDrop = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (!arr.length) return;
    const newItems: BloomItem[] = arr.map((f) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined;
      return {
        id,
        name: f.name,
        size: f.size,
        type: f.type,
        note: '',
        preview,
        warn: f.size > 40 * 1024 * 1024 ? 'large drop — may feel slow in the browser. no hard limit.' : null,
      };
    });
    setItems((prev) => [...newItems, ...prev]);
    setPublishing(true);
    for (let i = 0; i < arr.length; i++) {
      const file = arr[i];
      const item = newItems[i];
      const res = await publishLocalFile(file, {
        caption: sharedNote || item.note || undefined,
        color: '#A855F7',
        cardTitle: file.name,
        meta: { theme: 'quiet-aurora-bloom' },
      });
      if (res.ok && res.id) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, url: res.url, embed: res.embed || shareUrls(res.id!).app, published: true, warn: res.warn || it.warn }
              : it
          )
        );
      }
    }
    setPublishing(false);
  }, [sharedNote]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) onDrop(e.target.files);
    e.target.value = '';
  };

  const copyLink = (embed: string) => {
    navigator.clipboard.writeText(embed);
  };

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-12"
        >
          <p className="text-[13px] tracking-widest text-[#A855F7] uppercase mb-2">Quiet Aurora Bloom</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Petals open under soft aurora light.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">
            Drop local files. They settle as soft blooming petals that gently expand and catch violet-cyan light with staggered Apple-style springs on frosted glass.
            Shared bloom note, per-petal whispers, live image previews, soft violet accent.
            Soft size warnings only — never hard limits. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-6 mb-10">
          <motion.div
            whileHover={{ scale: 1.005 }}
            className={`glass rounded-[36px] p-10 text-center border-2 border-dashed transition-colors ${dragOver ? 'border-[#A855F7]/60 bg-[#A855F7]/5' : 'border-white/10'}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); onDrop(e.dataTransfer.files); }}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" multiple className="hidden" onChange={handleFile} />
            <p className="text-lg font-medium text-white mb-2">Drop files here</p>
            <p className="text-sm text-neutral-500">or click to browse. Large files warn softly — no caps.</p>
            {publishing && <p className="text-xs text-[#A855F7] mt-3">blooming petals…</p>}
          </motion.div>

          <div className="glass rounded-[36px] p-6 flex-1">
            <label className="text-xs text-neutral-500 uppercase tracking-wide">Shared bloom note</label>
            <textarea
              value={sharedNote}
              onChange={(e) => setSharedNote(e.target.value)}
              placeholder="A quiet line that threads every petal…"
              className="w-full mt-2 bg-transparent border-0 resize-none text-white placeholder:text-neutral-600 focus:outline-none text-sm leading-relaxed"
              rows={4}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.85, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: idx * 0.05 }}
                className="glass rounded-[32px] p-5 apple-card border border-white/5"
              >
                <div className="flex items-start gap-4">
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-16 h-16 rounded-2xl object-cover border border-white/10" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-[#A855F7]/20 grid place-items-center text-[#A855F7] text-lg font-medium">
                      {(item.name || 'B')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500">{(item.size / 1024 / 1024).toFixed(1)} MB</p>
                    {item.warn && <p className="text-[11px] text-amber-400/80 mt-1">{item.warn}</p>}
                  </div>
                </div>
                <textarea
                  value={item.note}
                  onChange={(e) => updateNote(item.id, e.target.value)}
                  placeholder="whisper for this petal…"
                  className="w-full mt-3 bg-black/20 rounded-2xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 border border-white/5 focus:outline-none focus:border-[#A855F7]/30 resize-none"
                  rows={2}
                />
                {item.published && item.embed && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => copyLink(item.embed!)}
                      className="flex-1 text-xs py-2 rounded-full bg-[#A855F7] text-white font-medium"
                    >
                      Copy Discord-ready link
                    </button>
                    <button
                      onClick={() => navigate('share', item.id)}
                      className="text-xs py-2 px-3 rounded-full glass text-white"
                    >
                      Open
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {items.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-neutral-500 mt-16 text-sm"
          >
            The bloom is still. Drop something to open the first petal.
          </motion.p>
        )}

        <div className="mt-16 text-center">
          <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white">
            ← back to vault
          </button>
        </div>
      </div>
    </div>
  );
}
