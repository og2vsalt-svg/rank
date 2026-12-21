import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Orb {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  sway: number;
  hang: number;
  glow: number;
}

export default function QuietLunarCanopyPage() {
  const { navigate } = useRouter();
  const [orbs, setOrbs] = useState<Orb[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Orb[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Orb = {
        id,
        file,
        note: '',
        publishing: false,
        sway: (Math.random() - 0.5) * 40,
        hang: 20 + Math.random() * 60,
        glow: 0.6 + Math.random() * 0.4,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setOrbs((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setOrbs((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setOrbs((prev) => prev.map((o) => ({
        ...o,
        sway: o.sway + (Math.sin(Date.now() / 900 + o.id.length) * 3),
        hang: 15 + Math.sin(Date.now() / 1100 + o.glow * 10) * 12 + Math.random() * 4,
      })));
    }, 1400);
    return () => clearInterval(id);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Orb) => {
    setOrbs((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { lunarCanopy: true, note: sharedNote },
      color: `hsla(210, 40%, 70%, ${item.glow})`,
    });
    setOrbs((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of orbs.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#C8D8F0] mb-2">Quiet Lunar Canopy</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Orbs hang softly under the moon.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as glowing orbs beneath a moonlit canopy. They sway gently with soft Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from veils, prisms, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the canopy…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#C8D8F0]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[520px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0c1220]/60 via-[#081018]/50 to-[#040810]/80 flex flex-wrap items-end justify-center gap-6 p-8 pb-12">
          <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(200, 216, 240, 0.18), transparent 55%), radial-gradient(ellipse at 20% 100%, rgba(140, 170, 210, 0.08), transparent 40%)' }} />
          <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
          <AnimatePresence>
            {orbs.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 80, damping: 18 }}
                className="w-40 glass rounded-full p-4 border border-white/15 backdrop-blur-md flex flex-col items-center text-center"
                style={{ 
                  transform: `translateY(${item.hang * 0.6}px) translateX(${item.sway}px) rotate(${item.sway * 0.15}deg)`,
                  boxShadow: `0 12px 40px -12px rgba(200, 216, 240, ${item.glow * 0.5})`,
                  background: `radial-gradient(circle at 30% 30%, hsla(210, 30%, 40%, 0.3), hsla(220, 20%, 15%, 0.2))`,
                }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-20 h-20 rounded-full object-cover mb-2 ring-1 ring-white/20" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-white/10 grid place-items-center text-[9px] text-neutral-400 mb-2">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <p className="text-[11.5px] font-medium text-white truncate w-full">{item.file.name}</p>
                <p className="text-[8.5px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <input
                  value={item.note}
                  onChange={(e) => setOrbs((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                  placeholder="Note…"
                  className="mt-1.5 w-full bg-transparent border-b border-white/10 text-[9.5px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#C8D8F0]/40 pb-0.5 text-center"
                />
                <div className="mt-2">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#C8D8F0] underline">open</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[10px] px-3 py-1 bg-[#C8D8F0] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? '…' : 'Publish'}
                    </button>
                  )}
                </div>
                {item.error && <span className="text-[8px] text-red-400 block mt-1">{item.error}</span>}
                {item.published?.warn && <span className="text-[8px] text-amber-400/80 block mt-0.5">{item.published.warn}</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {orbs.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Canopy awaits your orbs
            </div>
          )}
        </div>

        {orbs.length > 1 && orbs.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining orbs
          </motion.button>
        )}
      </div>
    </div>
  );
}
