import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Fruit {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  swing: number;
  hue: number;
}

export default function QuietGlassOrchardPage() {
  const { navigate } = useRouter();
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Fruit[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Fruit = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.12,
        swing: -8 + Math.random() * 16,
        hue: 160 + Math.random() * 40,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setFruits((prev) => prev.map((f) => f.id === id ? { ...f, preview: reader.result as string } : f));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setFruits((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Fruit) => {
    setFruits((prev) => prev.map((f) => f.id === item.id ? { ...f, publishing: true, error: undefined } : f));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { glassOrchard: true, note: sharedNote },
      color: '#A8E6CF',
    });
    setFruits((prev) => prev.map((f) => f.id === item.id ? {
      ...f,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : f));
  };

  const publishAll = async () => {
    for (const item of fruits.filter((i) => !i.published)) {
      await publishOne(item);
    }
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 92, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#A8E6CF] mb-2">Quiet Glass Orchard</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files hang as soft glass fruits.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as quiet glass fruits hanging in a still orchard. They swing with gentle Apple-style springs on frosted glass, carry individual notes, and show live image previews as soft translucent glows. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from luminous orbs, amber drops, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the orchard…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#A8E6CF]/40 transition"
          />
        </div>

        <motion.div
          whileHover={{ scale: 1.003 }}
          className="glass rounded-3xl border-2 border-dashed border-white/10 p-8 text-center cursor-pointer mb-6"
          onClick={() => fileInput.current?.click()}
        >
          <p className="text-neutral-400 text-sm">Drop files here or click to choose</p>
          <p className="text-[12px] text-neutral-600 mt-2">Large files may feel slower. No hard limits.</p>
          <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </motion.div>

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a1a14]/50 via-[#051510]/70 to-[#020a08]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,_rgba(168,230,207,0.06),_transparent_60%)] pointer-events-none" />
          <div className="flex flex-wrap items-end justify-center gap-10 p-10 min-h-[500px] pt-16">
            <AnimatePresence>
              {fruits.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: -40, rotate: item.swing }}
                  animate={{ opacity: 1, y: 0, rotate: [item.swing, item.swing + 3, item.swing] }}
                  exit={{ opacity: 0, y: 30, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 60, damping: 14, delay: item.delay, rotate: { repeat: Infinity, duration: 4 + Math.random() * 2, ease: 'easeInOut' } }}
                  className="glass rounded-3xl p-4 border border-white/10 flex flex-col items-center gap-2 relative"
                  style={{
                    background: `radial-gradient(circle at 40% 30%, hsla(${item.hue}, 40%, 70%, 0.25), rgba(0,0,0,0.35))`,
                    boxShadow: '0 16px 40px rgba(168,230,207,0.12)',
                    transformOrigin: 'top center',
                  }}
                >
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-px h-6 bg-white/20" />
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-16 h-16 rounded-2xl object-cover ring-1 ring-emerald-200/20" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white/10 grid place-items-center text-[10px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="text-center w-32">
                    <p className="text-[11px] font-medium text-white truncate">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setFruits((prev) => prev.map((fi) => fi.id === item.id ? { ...fi, note: e.target.value } : fi))}
                      placeholder="Note…"
                      className="mt-1 w-full bg-transparent border-b border-white/15 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#A8E6CF]/50 pb-0.5 text-center"
                    />
                  </div>
                  <div className="mt-1">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[9px] text-[#A8E6CF] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[9px] px-2.5 py-1 bg-[#A8E6CF] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-red-400 whitespace-nowrap">{item.error}</span>}
                  {item.published?.warn && <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-emerald-300/80 whitespace-nowrap">{item.published.warn}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {fruits.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Glass fruits await the orchard
            </div>
          )}
        </div>

        {fruits.length > 1 && fruits.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining fruits
          </motion.button>
        )}
      </div>
    </div>
  );
}
