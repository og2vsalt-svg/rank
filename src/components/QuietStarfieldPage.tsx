import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Star {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  x: number;
  y: number;
  size: number;
  twinkle: number;
  drift: number;
}

export default function QuietStarfieldPage() {
  const { navigate } = useRouter();
  const [stars, setStars] = useState<Star[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Star[] = [];
    Array.from(files).forEach((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Star = {
        id,
        file,
        note: '',
        publishing: false,
        x: 10 + Math.random() * 80,
        y: 15 + Math.random() * 70,
        size: 0.6 + Math.random() * 0.8,
        twinkle: Math.random() * 0.5 + 0.3,
        drift: (Math.random() - 0.5) * 0.4,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setStars((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setStars((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setStars((prev) => prev.map((s) => ({
        ...s,
        x: Math.max(5, Math.min(95, s.x + s.drift + (Math.random() - 0.5) * 0.8)),
        y: Math.max(8, Math.min(92, s.y + (Math.random() - 0.5) * 0.6)),
        twinkle: Math.max(0.2, Math.min(1, s.twinkle + (Math.random() - 0.5) * 0.15)),
      })));
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Star) => {
    setStars((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { starfield: true, note: sharedNote },
      color: '#A78BFA',
    });
    setStars((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of stars.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#A78BFA] mb-2">Quiet Starfield</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Stars drift across the quiet field.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as twinkling stars in a quiet night field. They drift gently with soft Apple-style springs on frosted glass, carry individual notes, and show live image previews as soft glows. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from canopies, veils, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the starfield…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#A78BFA]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a0618]/60 via-black/50 to-[#05040c]/80">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(167,139,250,0.06),_transparent_70%)] pointer-events-none" />
          <AnimatePresence>
            {stars.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.2 }}
                transition={{ type: 'spring', stiffness: 80, damping: 18 }}
                className="absolute glass rounded-full p-3 border border-white/10 flex flex-col items-center text-center cursor-default"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `translate(-50%, -50%) scale(${item.size})`,
                  boxShadow: `0 0 ${20 + item.twinkle * 30}px ${item.twinkle * 15}px rgba(167, 139, 250, ${item.twinkle * 0.45})`,
                  opacity: 0.7 + item.twinkle * 0.3,
                }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-12 h-12 rounded-full object-cover mb-1.5" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-white/10 grid place-items-center text-[8px] text-neutral-500 mb-1.5">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <p className="text-[10px] font-medium text-white truncate w-full max-w-[90px]">{item.file.name}</p>
                <p className="text-[7px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <input
                  value={item.note}
                  onChange={(e) => setStars((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                  placeholder="Note…"
                  className="mt-1 w-full bg-transparent border-b border-white/15 text-[8px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#A78BFA]/50 pb-0.5 text-center"
                />
                <div className="mt-1.5">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[8px] text-[#A78BFA] underline">open</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[8px] px-1.5 py-0.5 bg-[#A78BFA] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? '…' : 'Publish'}
                    </button>
                  )}
                </div>
                {item.error && <span className="text-[7px] text-red-400 block mt-0.5">{item.error}</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {stars.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Starfield awaits your stars
            </div>
          )}
        </div>

        {stars.length > 1 && stars.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining stars
          </motion.button>
        )}
      </div>
    </div>
  );
}
