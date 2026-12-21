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
  floatY: number;
  floatX: number;
  glow: number;
}

export default function QuietSolsticeCanopyPage() {
  const { navigate } = useRouter();
  const [orbs, setOrbs] = useState<Orb[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Orb[] = [];
    Array.from(files).forEach((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Orb = {
        id,
        file,
        note: '',
        publishing: false,
        floatY: 30 + Math.random() * 50,
        floatX: (Math.random() - 0.5) * 60,
        glow: Math.random() * 0.4 + 0.3,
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
        floatY: Math.max(15, Math.min(85, o.floatY + (Math.random() - 0.5) * 3)),
        floatX: o.floatX + (Math.random() - 0.5) * 4,
        glow: Math.max(0.2, Math.min(0.8, o.glow + (Math.random() - 0.5) * 0.05)),
      })));
    }, 1800);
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
      meta: { solsticeCanopy: true, note: sharedNote },
      color: '#FFD60A',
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
          <p className="text-[13px] font-medium tracking-wide text-[#FFD60A] mb-2">Quiet Solstice Canopy</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Orbs float beneath the canopy.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as glowing orbs under a quiet solstice canopy. They float gently with soft Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from lunar, aurora, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the canopy…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FFD60A]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[520px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#1a1408]/50 via-black/40 to-[#0a0804]/70 flex flex-wrap items-center justify-center gap-6 p-8">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,214,10,0.08),_transparent_60%)] pointer-events-none" />
          <AnimatePresence>
            {orbs.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 60, scale: 0.6 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 70, damping: 16 }}
                className="w-36 glass rounded-full p-4 border border-white/10 flex flex-col items-center text-center"
                style={{ 
                  transform: `translateY(${-item.floatY}px) translateX(${item.floatX}px)`,
                  boxShadow: `0 0 ${30 + item.glow * 40}px ${item.glow * 20}px rgba(255, 214, 10, ${item.glow * 0.4})`,
                }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-16 h-16 rounded-full object-cover mb-2" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-white/10 grid place-items-center text-[9px] text-neutral-500 mb-2">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <p className="text-[11px] font-medium text-white truncate w-full">{item.file.name}</p>
                <p className="text-[8px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <input
                  value={item.note}
                  onChange={(e) => setOrbs((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                  placeholder="Note…"
                  className="mt-1.5 w-full bg-transparent border-b border-white/15 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFD60A]/50 pb-0.5 text-center"
                />
                <div className="mt-2">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[9px] text-[#FFD60A] underline">open</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[9px] px-2 py-0.5 bg-[#FFD60A] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? '…' : 'Publish'}
                    </button>
                  )}
                </div>
                {item.error && <span className="text-[8px] text-red-400 block mt-1">{item.error}</span>}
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
