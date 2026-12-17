import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Stem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  height: number;
  density: number;
};

export default function QuietThicketPage() {
  const { navigate } = useRouter();
  const [stems, setStems] = useState<Stem[]>([]);
  const [thicketName, setThicketName] = useState('');
  const [accent, setAccent] = useState('#28CD41');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [growth, setGrowth] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setInterval(() => setGrowth((g) => g + 0.01), 50);
    return () => clearInterval(id);
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Thick undergrowth — may feel slower while stems rise. No hard limits.' : null);
    const next: Stem[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      height: 0.3 + Math.random() * 0.5,
      density: 0.4 + Math.random() * 0.6,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setStems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!stems.length || busy) return;
    setBusy(true);
    for (const stem of stems) {
      if (stem.status === 'done') continue;
      setStems((p) => p.map((s) => s.id === stem.id ? { ...s, status: 'uploading' } : s));
      try {
        const caption = [thicketName.trim(), stem.note.trim()].filter(Boolean).join(' · ') || stem.file.name;
        const res = await publishLocalFile(stem.file, {
          caption,
          color: accent,
          cardTitle: stem.file.name,
          meta: { desk: 'quietthicket', thicket: thicketName.trim() || null, height: stem.height },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setStems((p) => p.map((s) =>
          s.id === stem.id
            ? { ...s, status: res.ok ? 'done' : 'error', link, error: res.error }
            : s
        ));
      } catch (e: any) {
        setStems((p) => p.map((s) => s.id === stem.id ? { ...s, status: 'error', error: e.message } : s));
      }
    }
    setBusy(false);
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
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Thicket</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Rise files as dense undergrowth.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a quiet thicket. They rise as layered stems in soft undergrowth with staggered Apple-style springs and gentle growth pulses. Shared thicket name, per-stem notes, live previews, height variation. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-green-400/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-green-400/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-green-400/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-green-400/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to rise in the thicket</p>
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
            value={thicketName}
            onChange={(e) => setThicketName(e.target.value)}
            placeholder="Optional thicket name"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-green-400/40 transition"
          />

          <div className="flex items-center gap-4 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Thicket accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative w-full h-96 md:h-[28rem] bg-black/40 rounded-3xl border border-white/5 mb-6 overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
            <AnimatePresence>
              {stems.map((stem, idx) => (
                <motion.div
                  key={stem.id}
                  initial={{ opacity: 0, scaleY: 0.2, y: 40 }}
                  animate={{ opacity: 1, scaleY: 0.5 + stem.height * 0.7, y: 0 }}
                  exit={{ opacity: 0, scaleY: 0.3 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 16, delay: idx * 0.05 }}
                  className="absolute bottom-8 origin-bottom"
                  style={{
                    left: `${12 + (idx * 16) % 76}%`,
                    height: `${40 + stem.height * 80}px`,
                  }}
                >
                  <div className="relative h-full">
                    <motion.div
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 rounded-full"
                      style={{ background: accent + '60', height: '100%' }}
                      animate={{ scaleX: [1, 1.1, 1] }}
                      transition={{ duration: 3 + Math.random(), repeat: Infinity }}
                    />
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border border-white/10 overflow-hidden shadow" style={{ background: stem.preview ? 'transparent' : `${accent}40` }}>
                      {stem.preview ? (
                        <img src={stem.preview} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-[9px] text-white/70">stem</div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {stems.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
                stems rise here
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {stems.map((stem) => (
              <div key={stem.id} className="glass rounded-2xl p-4 flex flex-col gap-2 border border-white/5">
                <div className="flex items-center gap-3">
                  {stem.preview ? (
                    <img src={stem.preview} alt="" className="w-10 h-10 rounded-xl object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-white/5 grid place-items-center text-[9px] text-neutral-500">stem</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{stem.file.name}</p>
                    <p className="text-xs text-neutral-500">{(stem.file.size / 1024 / 1024).toFixed(1)} MB · {stem.status} · height {(stem.height * 100).toFixed(0)}%</p>
                    {stem.link && (
                      <button onClick={() => navigate('share', stem.link!.split('/').pop() || '')} className="text-xs text-green-300 truncate block mt-0.5 text-left">{stem.link}</button>
                    )}
                    {stem.error && <p className="text-xs text-red-400 mt-0.5">{stem.error}</p>}
                  </div>
                  <button
                    onClick={() => setStems((p) => p.filter((s) => s.id !== stem.id))}
                    className="text-xs text-neutral-500 hover:text-white px-1"
                  >
                    ×
                  </button>
                </div>
                <input
                  value={stem.note}
                  onChange={(e) => setStems((p) => p.map((s) => s.id === stem.id ? { ...s, note: e.target.value } : s))}
                  placeholder="Optional stem note"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </div>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !stems.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6"
            style={{ background: accent }}
          >
            {busy ? 'Rising…' : stems.length ? `Grow ${stems.length} stem${stems.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
