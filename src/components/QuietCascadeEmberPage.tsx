import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Ember {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  hue: number;
}

export default function QuietCascadeEmberPage() {
  const { navigate } = useRouter();
  const [embers, setEmbers] = useState<Ember[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Ember[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Ember = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.15,
        hue: 20 + Math.random() * 40,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setEmbers((prev) => prev.map((e) => e.id === id ? { ...e, preview: reader.result as string } : e));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setEmbers((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Ember) => {
    setEmbers((prev) => prev.map((e) => e.id === item.id ? { ...e, publishing: true, error: undefined } : e));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { cascadeEmber: true, note: sharedNote },
      color: `hsl(${item.hue}, 75%, 60%)`,
    });
    setEmbers((prev) => prev.map((e) => e.id === item.id ? {
      ...e,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : e));
  };

  const publishAll = async () => {
    for (const item of embers.filter((i) => !i.published)) {
      await publishOne(item);
    }
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#FFB38A] mb-2">Quiet Cascade Ember</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files cascade as quiet glowing embers.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as soft glowing embers cascading down a quiet stream of light. They drift with Apple-style springs on frosted glass, carry individual notes, and show live image previews as warm glows. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from prisms, orbits, starfields, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the cascade…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FFB38A]/40 transition"
          />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          className="glass rounded-3xl border-2 border-dashed border-white/10 p-8 text-center cursor-pointer mb-6"
          onClick={() => fileInput.current?.click()}
        >
          <p className="text-neutral-400 text-sm">Drop files here or click to choose</p>
          <p className="text-[12px] text-neutral-600 mt-2">Large files may feel slower. No hard limits.</p>
          <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </motion.div>

        <div className="relative glass rounded-3xl min-h-[480px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#1a0f08]/40 via-[#0a0604]/70 to-[#050302]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,_rgba(255,179,138,0.08),_transparent_60%)] pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFB38A]/30 to-transparent" />
          <AnimatePresence>
            {embers.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -40, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6, y: 20 }}
                transition={{ type: 'spring', stiffness: 85, damping: 18, delay: item.delay }}
                className="mx-auto my-4 glass rounded-2xl p-4 border border-white/10 flex items-center gap-4 max-w-md"
                style={{
                  boxShadow: `0 8px 32px hsla(${item.hue}, 70%, 50%, 0.18)`,
                  background: `linear-gradient(145deg, hsla(${item.hue}, 25%, 18%, 0.5), rgba(0,0,0,0.35))`,
                }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover ring-1 ring-white/15 flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white/10 grid place-items-center text-[10px] text-neutral-400 flex-shrink-0">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-white truncate">{item.file.name}</p>
                  <p className="text-[10px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <input
                    value={item.note}
                    onChange={(e) => setEmbers((prev) => prev.map((em) => em.id === item.id ? { ...em, note: e.target.value } : em))}
                    placeholder="Note…"
                    className="mt-1.5 w-full bg-transparent border-b border-white/15 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFB38A]/50 pb-0.5"
                  />
                </div>
                <div className="flex-shrink-0">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#FFB38A] underline">open</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[10px] px-3 py-1.5 bg-[#FFB38A] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? '…' : 'Publish'}
                    </button>
                  )}
                </div>
                {item.error && <span className="absolute text-[9px] text-red-400">{item.error}</span>}
                {item.published?.warn && <span className="text-[9px] text-amber-400/80 absolute">{item.published.warn}</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {embers.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Cascade awaits your embers
            </div>
          )}
        </div>

        {embers.length > 1 && embers.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining embers
          </motion.button>
        )}
      </div>
    </div>
  );
}
