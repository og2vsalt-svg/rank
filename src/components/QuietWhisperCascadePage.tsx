import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type CascadeItem = {
  id: string;
  name: string;
  size: number;
  type: string;
  note: string;
  url?: string;
  embed?: string;
  warn?: string | null;
  published?: boolean;
  preview?: string;
};

export default function QuietWhisperCascadePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<CascadeItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (!arr.length) return;
    const newItems: CascadeItem[] = await Promise.all(
      arr.map(async (f) => {
        let preview: string | undefined;
        if (f.type.startsWith('image/')) {
          preview = URL.createObjectURL(f);
        }
        return {
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: f.name,
          size: f.size,
          type: f.type,
          note: '',
          warn: f.size > 40 * 1024 * 1024 ? 'large drop — may feel slow in the browser. no hard limit.' : null,
          preview,
        };
      })
    );
    setItems((prev) => [...newItems, ...prev]);
    setPublishing(true);
    for (let i = 0; i < arr.length; i++) {
      const file = arr[i];
      const item = newItems[i];
      const res = await publishLocalFile(file, {
        caption: sharedNote || item.note || undefined,
        color: '#BF5AF2',
        cardTitle: file.name,
        meta: { theme: 'quiet-whisper-cascade' },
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

  const moveItem = (id: string, dir: -1 | 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.id === id);
      if (idx < 0) return prev;
      const next = [...prev];
      const [removed] = next.splice(idx, 1);
      next.splice(Math.max(0, Math.min(next.length, idx + dir)), 0, removed);
      return next;
    });
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-12"
        >
          <p className="text-[13px] tracking-widest text-[#BF5AF2] uppercase mb-2">Quiet Whisper Cascade</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
            Soft whispers cascade gently.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">
            Drop local files. They settle as soft cascading whispers that gently fall and catch soft violet with staggered Apple-style springs on frosted glass.
            Shared cascade note, per-whisper notes, live image previews, reorder freely. Soft size warnings only — never hard limits.
            Polished Discord embeds on every link.
          </p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-6 mb-10">
          <motion.div
            whileHover={{ scale: 1.005 }}
            className={`glass rounded-[36px] p-10 text-center border-2 border-dashed transition-colors ${dragOver ? 'border-[#BF5AF2]/60 bg-[#BF5AF2]/5' : 'border-white/10'}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); onDrop(e.dataTransfer.files); }}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" multiple className="hidden" onChange={handleFile} />
            <p className="text-lg font-medium text-white mb-2">Drop files here</p>
            <p className="text-sm text-neutral-500">or click to browse. Large files warn softly — no caps.</p>
            {publishing && <p className="text-xs text-[#BF5AF2] mt-3">cascading whispers…</p>}
          </motion.div>

          <div className="glass rounded-[36px] p-6 flex-1">
            <label className="text-xs text-neutral-500 uppercase tracking-wide">Shared cascade note</label>
            <textarea
              value={sharedNote}
              onChange={(e) => setSharedNote(e.target.value)}
              placeholder="A quiet line that threads every whisper…"
              className="w-full mt-2 bg-transparent border-0 resize-none text-white placeholder:text-neutral-600 focus:outline-none text-sm leading-relaxed"
              rows={4}
            />
          </div>
        </div>

        <div className="space-y-5">
          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 160, damping: 20, delay: idx * 0.03 }}
                className="glass rounded-[32px] p-5 apple-card border border-white/5 flex flex-col md:flex-row gap-4"
              >
                {item.preview && (
                  <img src={item.preview} alt="" className="w-full md:w-32 h-32 object-cover rounded-2xl" />
                )}
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#BF5AF2]/20 grid place-items-center text-[#BF5AF2] text-sm font-medium">
                      {(item.name || 'W')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{item.name}</p>
                      <p className="text-xs text-neutral-500">{(item.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => moveItem(item.id, -1)} className="text-xs px-2 py-1 rounded-full glass text-neutral-400">↑</button>
                      <button onClick={() => moveItem(item.id, 1)} className="text-xs px-2 py-1 rounded-full glass text-neutral-400">↓</button>
                    </div>
                  </div>
                  {item.warn && <p className="text-[11px] text-amber-400/80 mb-2">{item.warn}</p>}
                  <textarea
                    value={item.note}
                    onChange={(e) => setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, note: e.target.value } : it))}
                    placeholder="whisper for this cascade…"
                    className="w-full bg-black/20 rounded-2xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 border border-white/5 focus:outline-none focus:border-[#BF5AF2]/30 resize-none"
                    rows={2}
                  />
                  {item.published && item.embed && (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => copyLink(item.embed!)}
                        className="flex-1 text-xs py-2 rounded-full bg-[#BF5AF2] text-black font-medium"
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
                </div>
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
            The cascade is still. Drop something to start the whisper.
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
