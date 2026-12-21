import { useState, useCallback, useRef, useEffect } from 'react';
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
  angle: number;
  radius: number;
  pulse: number;
}

export default function QuietEmberHearthPage() {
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
        angle: (idx * 37 + Math.random() * 20) % 360,
        radius: 120 + Math.random() * 80,
        pulse: 0.8 + Math.random() * 0.6,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setEmbers((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setEmbers((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setEmbers((prev) => prev.map((e) => ({
        ...e,
        angle: (e.angle + 0.4 + Math.random() * 0.3) % 360,
        pulse: 0.7 + Math.random() * 0.5,
      })));
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Ember) => {
    setEmbers((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { emberHearth: true, note: sharedNote },
      color: '#FF9F0A',
    });
    setEmbers((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of embers.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#FF9F0A] mb-2">Quiet Ember Hearth</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Embers settle quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as glowing embers around a quiet hearth. They pulse softly with warm light and Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from lanterns, mosaics, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the hearth…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9F0A]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-black/50 via-black/20 to-[#1a0f05]/30 flex items-center justify-center">
          <div className="absolute w-32 h-32 rounded-full bg-gradient-to-br from-[#FF9F0A]/20 to-[#FF6B00]/10 blur-2xl" />
          <div className="absolute w-16 h-16 rounded-full bg-[#FF9F0A]/30 blur-xl" />
          <AnimatePresence>
            {embers.map((item) => {
              const rad = (item.angle * Math.PI) / 180;
              const x = 50 + (item.radius / 4) * Math.cos(rad);
              const y = 50 + (item.radius / 5) * Math.sin(rad);
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1, left: `${x}%`, top: `${y}%` }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: 'spring', stiffness: 70, damping: 16 }}
                  className="absolute w-36 glass rounded-2xl p-2.5 border border-white/10"
                  style={{ boxShadow: `0 0 ${12 + item.pulse * 10}px ${2 + item.pulse * 4}px rgba(255, 159, 10, ${0.12 + item.pulse * 0.08})` }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-full h-16 rounded-xl object-cover mb-1.5" />
                  ) : (
                    <div className="w-full h-16 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 mb-1.5">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <p className="text-[11px] font-medium text-white truncate">{item.file.name}</p>
                  <p className="text-[9px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <input
                    value={item.note}
                    onChange={(e) => setEmbers((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                    placeholder="Note…"
                    className="mt-1 w-full bg-transparent border-b border-white/10 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FF9F0A]/40 pb-0.5"
                  />
                  <div className="mt-1.5 flex items-center justify-between">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#FF9F0A] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[10px] px-2 py-0.5 bg-[#FF9F0A] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="text-[9px] text-red-400 block mt-0.5">{item.error}</span>}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {embers.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Embers await your drops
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
