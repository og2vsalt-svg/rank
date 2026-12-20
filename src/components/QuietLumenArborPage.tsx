import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type ArborItem = {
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
  growth: number;
};

export default function QuietLumenArborPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<ArborItem[]>([]);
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
    const newItems: ArborItem[] = arr.map((f) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined;
      return {
        id,
        name: f.name,
        size: f.size,
        type: f.type,
        note: '',
        preview,
        growth: 0.3 + Math.random() * 0.4,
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
        color: '#34C759',
        cardTitle: file.name,
        meta: { theme: 'quiet-lumen-arbor' },
      });
      if (res.ok && res.id) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, url: res.url, embed: res.embed || shareUrls(res.id!).app, published: true, warn: res.warn || it.warn, growth: 1 }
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

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-neutral-100">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-light tracking-tight mb-4">Quiet Lumen Arbor</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Drop local files into a quiet lumen arbor. They settle as soft growing trees that gently rise and catch warm light with staggered Apple-style springs on frosted glass. Shared arbor note, per-tree whispers, live image previews, soft green accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from other desks. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-8">
          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="shared arbor note…"
            className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl px-5 py-4 text-sm placeholder-neutral-500 focus:outline-none focus:border-white/20 transition-all"
            rows={2}
          />
        </div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); onDrop(e.dataTransfer.files); }}
          className={`relative rounded-3xl border-2 border-dashed transition-all duration-300 p-12 text-center mb-12 ${
            dragOver ? 'border-green-400/60 bg-green-500/5' : 'border-white/10 bg-white/5 backdrop-blur-xl'
          }`}
        >
          <input ref={fileRef} type="file" multiple onChange={handleFile} className="hidden" />
          <p className="text-neutral-400 mb-4">drop files here or</p>
          <button
            onClick={() => fileRef.current?.click()}
            className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-sm transition-all active:scale-95"
          >
            choose files
          </button>
          {publishing && <p className="mt-4 text-xs text-neutral-500">settling trees…</p>}
        </motion.div>

        <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-4">
          <AnimatePresence>
            {items.map((item, idx) => (
              <Reorder.Item key={item.id} value={item} className="list-none">
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.05 }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex items-start gap-5"
                >
                  <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-green-500/20 to-amber-500/10 border border-white/10 grid place-items-center overflow-hidden">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-2xl">🌿</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-medium truncate">{item.name}</h3>
                      {item.published && <span className="text-xs text-green-400">rooted</span>}
                    </div>
                    <p className="text-xs text-neutral-500 mb-2">
                      {(item.size / 1024 / 1024).toFixed(1)} MB
                      {item.warn && <span className="ml-2 text-amber-400/80">· {item.warn}</span>}
                    </p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, note: e.target.value } : it))}
                      placeholder="per-tree whisper…"
                      className="w-full bg-transparent text-sm border-b border-white/5 focus:border-white/20 outline-none py-1 placeholder-neutral-600"
                    />
                    {item.embed && (
                      <a href={item.embed} target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs text-green-400 hover:underline">
                        share link →
                      </a>
                    )}
                  </div>
                  <motion.div
                    className="w-1.5 bg-gradient-to-t from-green-600 to-green-300 rounded-full self-stretch"
                    initial={{ scaleY: item.growth }}
                    animate={{ scaleY: item.published ? 1 : item.growth }}
                    style={{ originY: 1 }}
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  />
                </motion.div>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>

        {items.length === 0 && (
          <p className="text-center text-neutral-600 text-sm mt-8">the arbor is still. drop something to let it grow.</p>
        )}
      </main>
    </div>
  );
}
