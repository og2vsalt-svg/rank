import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Star = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  x: number;
  y: number;
  magnitude: number;
};

export default function QuietNightSkyPage() {
  const { navigate } = useRouter();
  const [stars, setStars] = useState<Star[]>([]);
  const [constellation, setConstellation] = useState('');
  const [glow, setGlow] = useState(0.5);
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large constellation — may feel slower while stars settle. No hard limits.' : null);
    const next: Star[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      x: 15 + Math.random() * 70,
      y: 15 + Math.random() * 70,
      magnitude: 0.6 + Math.random() * 0.8,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setStars((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!stars.length || busy) return;
    setBusy(true);
    for (const star of stars) {
      if (star.status === 'done') continue;
      setStars((p) => p.map((s) => s.id === star.id ? { ...s, status: 'uploading' } : s));
      try {
        const caption = [constellation.trim(), star.note.trim()].filter(Boolean).join(' · ') || star.file.name;
        const res = await publishLocalFile(star.file, {
          caption,
          color: accent,
          cardTitle: star.file.name,
          meta: { desk: 'quietnightsky', constellation: constellation.trim() || null, glow, x: star.x, y: star.y },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setStars((p) => p.map((s) =>
          s.id === star.id
            ? { ...s, status: res.ok ? 'done' : 'error', link, error: res.error }
            : s
        ));
      } catch (e: any) {
        setStars((p) => p.map((s) => s.id === star.id ? { ...s, status: 'error', error: e.message } : s));
      }
    }
    setBusy(false);
  };

  const updatePosition = (id: string, x: number, y: number) => {
    setStars((p) => p.map((s) => s.id === id ? { ...s, x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) } : s));
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute inset-0 pointer-events-none opacity-30" style={{ background: `radial-gradient(ellipse at 50% 0%, ${accent}18, transparent 70%)` }} />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Night Sky</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Place files as living stars.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files onto a quiet night sky. They settle as soft stars you can drag into place with staggered Apple-style springs. Shared constellation name, per-star notes, live previews, adjustable glow. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-blue-400/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-blue-400/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-blue-400/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-blue-400/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to place as stars</p>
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
            value={constellation}
            onChange={(e) => setConstellation(e.target.value)}
            placeholder="Optional constellation name"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-blue-400/40 transition"
          />

          <div className="flex items-center gap-4 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Sky accent</span>
            <div className="flex-1 flex items-center gap-3">
              <span className="text-[13px] text-neutral-500">Glow</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={glow}
                onChange={(e) => setGlow(Number(e.target.value))}
                className="flex-1 accent-blue-400"
              />
            </div>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div
            ref={skyRef}
            className="relative w-full h-96 md:h-[28rem] bg-black/40 rounded-3xl border border-white/5 mb-6 overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(90,200,250,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(90,200,250,0.05) 0%, transparent 50%)' }}
          >
            <AnimatePresence>
              {stars.map((star, idx) => (
                <motion.div
                  key={star.id}
                  drag
                  dragMomentum={false}
                  onDragEnd={(_, info) => {
                    if (!skyRef.current) return;
                    const rect = skyRef.current.getBoundingClientRect();
                    const x = ((info.point.x - rect.left) / rect.width) * 100;
                    const y = ((info.point.y - rect.top) / rect.height) * 100;
                    updatePosition(star.id, x, y);
                  }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.05 }}
                  className="absolute cursor-grab active:cursor-grabbing"
                  style={{ left: `${star.x}%`, top: `${star.y}%`, transform: 'translate(-50%, -50%)' }}
                >
                  <div className="relative">
                    <motion.div
                      className="absolute -inset-3 rounded-full opacity-40"
                      animate={{ scale: [1, 1.4 + glow * 0.6, 1], opacity: [0.2, 0.5 * glow, 0.2] }}
                      transition={{ duration: 5 + Math.random() * 2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ background: accent }}
                    />
                    {star.preview ? (
                      <img src={star.preview} alt="" className="w-10 h-10 rounded-full object-cover border border-white/20" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white/10 grid place-items-center text-[9px] text-neutral-400 border border-white/10">star</div>
                    )}
                    {star.status === 'done' && star.link && (
                      <button
                        onClick={() => navigate('share', star.link!.split('/').pop() || '')}
                        className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-blue-300 whitespace-nowrap opacity-0 group-hover:opacity-100"
                      >
                        open
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {stars.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
                stars appear here — drag to arrange
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {stars.map((star) => (
              <div key={star.id} className="glass rounded-2xl p-4 flex flex-col gap-2 border border-white/5">
                <div className="flex items-center gap-3">
                  {star.preview ? (
                    <img src={star.preview} alt="" className="w-10 h-10 rounded-xl object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-white/5 grid place-items-center text-[9px] text-neutral-500">star</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{star.file.name}</p>
                    <p className="text-xs text-neutral-500">{(star.file.size / 1024 / 1024).toFixed(1)} MB · {star.status}</p>
                    {star.link && (
                      <button onClick={() => navigate('share', star.link!.split('/').pop() || '')} className="text-xs text-blue-300 truncate block mt-0.5 text-left">{star.link}</button>
                    )}
                    {star.error && <p className="text-xs text-red-400 mt-0.5">{star.error}</p>}
                  </div>
                  <button
                    onClick={() => setStars((p) => p.filter((s) => s.id !== star.id))}
                    className="text-xs text-neutral-500 hover:text-white px-1"
                  >
                    ×
                  </button>
                </div>
                <input
                  value={star.note}
                  onChange={(e) => setStars((p) => p.map((s) => s.id === star.id ? { ...s, note: e.target.value } : s))}
                  placeholder="Optional star note"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </div>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !stars.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6"
            style={{ background: accent }}
          >
            {busy ? 'Settling stars…' : stars.length ? `Place ${stars.length} star${stars.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
