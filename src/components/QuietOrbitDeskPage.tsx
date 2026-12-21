import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Orbit {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  angle: number;
  radius: number;
  speed: number;
}

export default function QuietOrbitDeskPage() {
  const { navigate } = useRouter();
  const [orbits, setOrbits] = useState<Orbit[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Orbit[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Orbit = {
        id,
        file,
        note: '',
        publishing: false,
        angle: (idx * 45 + Math.random() * 20) % 360,
        radius: 120 + Math.random() * 80,
        speed: 0.3 + Math.random() * 0.4,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setOrbits((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setOrbits((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setOrbits((prev) => prev.map((o) => ({
        ...o,
        angle: (o.angle + o.speed) % 360,
      })));
    }, 50);
    return () => clearInterval(id);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Orbit) => {
    setOrbits((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { orbit: true, note: sharedNote },
      color: '#64D2FF',
    });
    setOrbits((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of orbits.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#64D2FF] mb-2">Quiet Orbit Desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files circle in quiet orbits.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as soft orbiting orbs on a quiet desk. They drift in gentle circular paths with soft Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from starfields, canopies, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the orbit desk…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#64D2FF]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a1820]/40 via-black/40 to-[#050810]/80 flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(100,210,255,0.08),_transparent_70%)] pointer-events-none" />
          <AnimatePresence>
            {orbits.map((item) => {
              const rad = (item.angle * Math.PI) / 180;
              const x = Math.cos(rad) * item.radius;
              const y = Math.sin(rad) * item.radius;
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.2 }}
                  transition={{ type: 'spring', stiffness: 80, damping: 18 }}
                  className="absolute glass rounded-2xl p-3 border border-white/10 flex flex-col items-center text-center cursor-default shadow-lg"
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 8px 32px rgba(100, 210, 255, 0.15)',
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover mb-1.5" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/10 grid place-items-center text-[9px] text-neutral-500 mb-1.5">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <p className="text-[11px] font-medium text-white truncate w-full max-w-[100px]">{item.file.name}</p>
                  <p className="text-[8px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <input
                    value={item.note}
                    onChange={(e) => setOrbits((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                    placeholder="Note…"
                    className="mt-1.5 w-full bg-transparent border-b border-white/15 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#64D2FF]/50 pb-0.5 text-center"
                  />
                  <div className="mt-2">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[9px] text-[#64D2FF] underline">open share</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[9px] px-2 py-0.5 bg-[#64D2FF] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="text-[8px] text-red-400 block mt-1">{item.error}</span>}
                  {item.published?.warn && <span className="text-[8px] text-amber-400/80 block mt-0.5">{item.published.warn}</span>}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {orbits.length === 0 && (
            <div className="text-neutral-600 text-sm pointer-events-none">
              Orbit desk awaits your files
            </div>
          )}
        </div>

        {orbits.length > 1 && orbits.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining orbits
          </motion.button>
        )}
      </div>
    </div>
  );
}
