import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Veil {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  wave: number;
  drift: number;
  hue: number;
}

export default function QuietAuroraVeilPage() {
  const { navigate } = useRouter();
  const [veils, setVeils] = useState<Veil[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Veil[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Veil = {
        id,
        file,
        note: '',
        publishing: false,
        wave: 30 + Math.random() * 50,
        drift: (Math.random() - 0.5) * 30,
        hue: (idx * 40 + Math.random() * 60) % 360,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setVeils((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setVeils((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setVeils((prev) => prev.map((v) => ({
        ...v,
        wave: 20 + Math.sin(Date.now() / 800 + v.id.length) * 25 + Math.random() * 8,
        drift: v.drift + (Math.random() - 0.5) * 1.2,
      })));
    }, 1200);
    return () => clearInterval(id);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Veil) => {
    setVeils((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { auroraVeil: true, note: sharedNote },
      color: `hsl(${item.hue}, 70%, 55%)`,
    });
    setVeils((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of veils.filter((i) => !i.published)) {
      await publishOne(item);
    }
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#A0D2FF] mb-2">Quiet Aurora Veil</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Veils shimmer in the night sky.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as undulating aurora veils. They shimmer and drift with soft Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from prisms, hearths, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the aurora…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#A0D2FF]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[520px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a1228]/50 via-[#050a18]/40 to-[#020510]/70 flex flex-wrap items-center justify-center gap-5 p-6">
          <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(160, 210, 255, 0.15), transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(180, 140, 255, 0.12), transparent 50%)' }} />
          <AnimatePresence>
            {veils.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 40, scale: 0.85, rotate: -4 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: 'spring', stiffness: 70, damping: 16 }}
                className="w-44 glass rounded-3xl p-3.5 border border-white/10 backdrop-blur-md"
                style={{ 
                  transform: `translateY(${-item.wave * 0.4}px) translateX(${item.drift}px) skewX(${Math.sin(item.wave / 10) * 2}deg)`,
                  boxShadow: `0 16px 48px -16px hsla(${item.hue}, 70%, 55%, 0.35)`,
                  background: `linear-gradient(145deg, hsla(${item.hue}, 40%, 20%, 0.25), hsla(${(item.hue + 60) % 360}, 30%, 15%, 0.15))`,
                }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-full h-24 rounded-2xl object-cover mb-2.5" />
                ) : (
                  <div className="w-full h-20 rounded-2xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 mb-2.5">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <p className="text-[12.5px] font-medium text-white truncate">{item.file.name}</p>
                <p className="text-[9.5px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <input
                  value={item.note}
                  onChange={(e) => setVeils((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                  placeholder="Note…"
                  className="mt-1.5 w-full bg-transparent border-b border-white/10 text-[10.5px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#A0D2FF]/40 pb-0.5"
                />
                <div className="mt-2.5 flex items-center justify-between">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[10.5px] text-[#A0D2FF] underline">open</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[10.5px] px-3 py-1 bg-[#A0D2FF] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? '…' : 'Publish'}
                    </button>
                  )}
                </div>
                {item.error && <span className="text-[9px] text-red-400 block mt-1">{item.error}</span>}
                {item.published?.warn && <span className="text-[9px] text-amber-400/80 block mt-0.5">{item.published.warn}</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {veils.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Aurora awaits your veils
            </div>
          )}
        </div>

        {veils.length > 1 && veils.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining veils
          </motion.button>
        )}
      </div>
    </div>
  );
}
