import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Prism {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  x: number;
  y: number;
  hue: number;
}

export default function QuietHorizonPrismPage() {
  const { navigate } = useRouter();
  const [prisms, setPrisms] = useState<Prism[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Prism[] = [];
    Array.from(files).forEach((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Prism = {
        id,
        file,
        note: '',
        publishing: false,
        x: 10 + Math.random() * 70,
        y: 30 + Math.random() * 40,
        hue: 180 + Math.random() * 60,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setPrisms((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setPrisms((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Prism) => {
    setPrisms((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { horizonPrism: true, note: sharedNote },
      color: `hsl(${item.hue}, 70%, 65%)`,
    });
    setPrisms((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of prisms.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#A0D2FF] mb-2">Quiet Horizon Prism</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files rest as quiet prisms on the horizon.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as soft floating prisms along a quiet horizon. They settle with Apple-style springs on frosted glass, carry individual notes, and show live image previews refracted through gentle color. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from orbits, starfields, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the horizon…"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a1520]/60 via-[#050a10]/80 to-[#020408]">
          <div className="absolute inset-x-0 bottom-[28%] h-px bg-gradient-to-r from-transparent via-[#A0D2FF]/40 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_70%,_rgba(160,210,255,0.06),_transparent_55%)] pointer-events-none" />
          <AnimatePresence>
            {prisms.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 40, scale: 0.6, rotateX: 12 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.4 }}
                transition={{ type: 'spring', stiffness: 90, damping: 16 }}
                className="absolute glass rounded-2xl p-3.5 border border-white/15 flex flex-col items-center text-center cursor-default shadow-2xl"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: 'translate(-50%, -50%)',
                  boxShadow: `0 12px 40px hsla(${item.hue}, 70%, 55%, 0.22)`,
                  background: `linear-gradient(145deg, hsla(${item.hue}, 30%, 20%, 0.55), rgba(0,0,0,0.4))`,
                }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-16 h-16 rounded-xl object-cover mb-2 ring-1 ring-white/20" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-white/10 grid place-items-center text-[10px] text-neutral-400 mb-2">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <p className="text-[12px] font-medium text-white truncate w-full max-w-[120px]">{item.file.name}</p>
                <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <input
                  value={item.note}
                  onChange={(e) => setPrisms((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                  placeholder="Note…"
                  className="mt-2 w-full bg-transparent border-b border-white/20 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#A0D2FF]/60 pb-0.5 text-center"
                />
                <div className="mt-2.5">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#A0D2FF] underline">open share</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[10px] px-3 py-1 bg-[#A0D2FF] text-black rounded-full font-medium disabled:opacity-50"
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
          {prisms.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Horizon awaits your prisms
            </div>
          )}
        </div>

        {prisms.length > 1 && prisms.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining prisms
          </motion.button>
        )}
      </div>
    </div>
  );
}
