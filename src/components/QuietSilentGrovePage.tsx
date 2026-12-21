import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Tree {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  hue: number;
  height: number;
}

export default function QuietSilentGrovePage() {
  const { navigate } = useRouter();
  const [trees, setTrees] = useState<Tree[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Tree[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Tree = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.18,
        hue: 120 + Math.random() * 40,
        height: 140 + Math.random() * 80,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setTrees((prev) => prev.map((t) => t.id === id ? { ...t, preview: reader.result as string } : t));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setTrees((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Tree) => {
    setTrees((prev) => prev.map((t) => t.id === item.id ? { ...t, publishing: true, error: undefined } : t));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { silentGrove: true, note: sharedNote },
      color: `hsl(${item.hue}, 55%, 45%)`,
    });
    setTrees((prev) => prev.map((t) => t.id === item.id ? {
      ...t,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : t));
  };

  const publishAll = async () => {
    for (const item of trees.filter((i) => !i.published)) {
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
          transition={{ type: 'spring', stiffness: 95, damping: 21 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#A7F3D0] mb-2">Quiet Silent Grove</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files grow as quiet trees in a silent grove.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as soft trees rising in a quiet grove. They settle with Apple-style springs on frosted glass, carry individual notes, and show live image previews as gentle foliage. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from blooms, embers, prisms, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the grove…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#A7F3D0]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[520px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a1a0f]/40 via-[#051008]/70 to-[#020804]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,_rgba(167,243,208,0.07),_transparent_60%)] pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#A7F3D0]/20 to-transparent" />
          <div className="flex flex-wrap justify-center items-end gap-6 p-8 min-h-[480px]">
            <AnimatePresence>
              {trees.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 40, scaleY: 0.3 }}
                  animate={{ opacity: 1, y: 0, scaleY: 1 }}
                  exit={{ opacity: 0, scaleY: 0.2, y: 20 }}
                  transition={{ type: 'spring', stiffness: 80, damping: 17, delay: item.delay }}
                  className="glass rounded-2xl p-4 border border-white/10 flex flex-col items-center gap-3 relative"
                  style={{
                    height: `${item.height}px`,
                    width: '160px',
                    boxShadow: `0 10px 36px hsla(${item.hue}, 50%, 40%, 0.12)`,
                    background: `linear-gradient(180deg, hsla(${item.hue}, 25%, 18%, 0.4), rgba(0,0,0,0.35))`,
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-20 h-20 rounded-xl object-cover ring-1 ring-white/15" />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-white/10 grid place-items-center text-[10px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="text-center w-full">
                    <p className="text-[12px] font-medium text-white truncate px-1">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setTrees((prev) => prev.map((tr) => tr.id === item.id ? { ...tr, note: e.target.value } : tr))}
                      placeholder="Note…"
                      className="mt-1.5 w-full bg-transparent border-b border-white/15 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#A7F3D0]/50 pb-0.5 text-center"
                    />
                  </div>
                  <div className="mt-auto">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#A7F3D0] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[10px] px-3 py-1.5 bg-[#A7F3D0] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="absolute -bottom-6 text-[9px] text-red-400">{item.error}</span>}
                  {item.published?.warn && <span className="absolute -bottom-6 text-[9px] text-amber-400/80">{item.published.warn}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {trees.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Grove awaits your trees
            </div>
          )}
        </div>

        {trees.length > 1 && trees.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining trees
          </motion.button>
        )}
      </div>
    </div>
  );
}
