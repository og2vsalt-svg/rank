import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type HorizonItem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  x: number;
};

export default function QuietAppleHorizonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<HorizonItem[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next: HorizonItem[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      x: 40 + (i % 5) * 160,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const caption = [sharedTitle.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietapplehorizon', sharedTitle: sharedTitle.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
      } catch (e: any) {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-[#0A84FF]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Apple Horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Settle on the horizon.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files. They settle into a living horizontal horizon of frosted glass cards you can drag with soft Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-[#0A84FF]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the horizon</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Optional shared horizon title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Horizon accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative min-h-[280px] mb-8 overflow-hidden rounded-3xl bg-black/20 border border-white/5">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  drag
                  dragMomentum={false}
                  dragElastic={0.15}
                  initial={{ opacity: 0, y: 40, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                  className="absolute top-8 glass rounded-2xl p-4 w-44 border border-white/5 cursor-grab active:cursor-grabbing"
                  style={{ left: item.x }}
                  onDragEnd={(_, info) => {
                    setItems((p) => p.map((i) => i.id === item.id ? { ...i, x: Math.max(8, i.x + info.offset.x) } : i));
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-full h-24 rounded-xl object-cover mb-2" />
                  ) : (
                    <div className="w-full h-24 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-2">file</div>
                  )}
                  <p className="text-xs font-medium truncate text-white">{item.file.name}</p>
                  <p className="text-[10px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                  {item.link && (
                    <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-[10px] text-blue-400 truncate block mt-1 text-left w-full">{item.link}</button>
                  )}
                  {item.error && <p className="text-[10px] text-red-400 mt-1">{item.error}</p>}
                  <input
                    value={item.note}
                    onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                    placeholder="quiet note"
                    className="w-full mt-2 bg-black/20 border border-white/5 rounded-lg px-2 py-1 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none"
                  />
                  <button
                    onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-black/60 text-[10px] text-neutral-400 hover:text-white grid place-items-center"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {items.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm">horizon awaits files</div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : items.length ? `Settle ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
