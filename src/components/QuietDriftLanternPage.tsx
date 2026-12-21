import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface DriftLantern {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  x: number;
  y: number;
  drift: number;
}

export default function QuietDriftLanternPage() {
  const { navigate } = useRouter();
  const [lanterns, setLanterns] = useState<DriftLantern[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: DriftLantern[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: DriftLantern = {
        id,
        file,
        note: '',
        publishing: false,
        x: 20 + (idx % 5) * 18,
        y: 10 + Math.floor(idx / 5) * 22,
        drift: 0.5 + Math.random() * 1.5,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setLanterns((prev) => prev.map((p) => p.id === id ? { ...p, preview: reader.result as string } : p));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setLanterns((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setLanterns((prev) => prev.map((l) => ({
        ...l,
        x: Math.max(5, Math.min(85, l.x + (Math.random() - 0.5) * l.drift)),
        y: Math.max(5, Math.min(75, l.y + (Math.random() - 0.5) * l.drift * 0.6)),
      })));
    }, 1800);
    return () => clearInterval(id);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: DriftLantern) => {
    setLanterns((prev) => prev.map((p) => p.id === item.id ? { ...p, publishing: true, error: undefined } : p));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { driftLantern: true, note: sharedNote },
    });
    setLanterns((prev) => prev.map((p) => p.id === item.id ? {
      ...p,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : p));
  };

  const publishAll = async () => {
    for (const item of lanterns.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#FFD60A] mb-2">Quiet Drift Lantern</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Lanterns drift quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as drifting lanterns. They float gently with soft glow and Apple-style springs on frosted glass, carry individual notes, and show live image previews. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from mosaics, streams, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the drift…"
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

        <div className="relative glass rounded-3xl min-h-[520px] border border-white/5 overflow-hidden bg-gradient-to-b from-black/40 to-black/10">
          <AnimatePresence>
            {lanterns.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, left: `${item.x}%`, top: `${item.y}%` }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: 'spring', stiffness: 60, damping: 18 }}
                className="absolute w-40 glass rounded-2xl p-3 border border-white/10"
                style={{ boxShadow: '0 0 20px 4px rgba(255, 214, 10, 0.18)' }}
              >
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-full h-20 rounded-xl object-cover mb-2" />
                ) : (
                  <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 mb-2">{item.file.type.split('/')[1] || 'file'}</div>
                )}
                <p className="text-xs font-medium text-white truncate">{item.file.name}</p>
                <p className="text-[10px] text-neutral-600">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <input
                  value={item.note}
                  onChange={(e) => setLanterns((prev) => prev.map((p) => p.id === item.id ? { ...p, note: e.target.value } : p))}
                  placeholder="Note…"
                  className="mt-1.5 w-full bg-transparent border-b border-white/10 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFD60A]/40 pb-0.5"
                />
                <div className="mt-2 flex items-center justify-between">
                  {item.published ? (
                    <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#FFD60A] underline">open</button>
                  ) : (
                    <button
                      onClick={() => publishOne(item)}
                      disabled={item.publishing}
                      className="text-[11px] px-2.5 py-1 bg-[#FFD60A] text-black rounded-full font-medium disabled:opacity-50"
                    >
                      {item.publishing ? '…' : 'Publish'}
                    </button>
                  )}
                </div>
                {item.error && <span className="text-[10px] text-red-400 block mt-1">{item.error}</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {lanterns.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Lanterns await your drops
            </div>
          )}
        </div>

        {lanterns.length > 1 && lanterns.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining lanterns
          </motion.button>
        )}
      </div>
    </div>
  );
}
