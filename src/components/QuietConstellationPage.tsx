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
};

export default function QuietConstellationPage() {
  const { navigate } = useRouter();
  const [stars, setStars] = useState<Star[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next: Star[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      x: 20 + (i % 5) * 16 + Math.random() * 8,
      y: 25 + Math.floor(i / 5) * 18 + Math.random() * 6,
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
        const caption = [sharedNote.trim(), star.note.trim()].filter(Boolean).join(' · ') || star.file.name;
        const res = await publishLocalFile(star.file, {
          caption,
          color: accent,
          cardTitle: star.file.name,
          meta: { desk: 'quietconstellation', sharedNote: sharedNote.trim() || null, x: star.x, y: star.y },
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
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#5AC8FA]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Constellation</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Map the night.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as quiet stars. Drag them freely across the dark canvas to form your constellation. Shared note, per-star notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to place stars</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared constellation note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Star accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div ref={canvasRef} className="relative h-[420px] rounded-3xl bg-black/40 border border-white/5 overflow-hidden mb-6">
            <AnimatePresence>
              {stars.map((star) => (
                <motion.div
                  key={star.id}
                  drag
                  dragConstraints={canvasRef}
                  dragElastic={0.15}
                  dragMomentum={false}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  style={{ left: `${star.x}%`, top: `${star.y}%` }}
                  className="absolute cursor-grab active:cursor-grabbing"
                  onDragEnd={(_, info) => {
                    if (!canvasRef.current) return;
                    const rect = canvasRef.current.getBoundingClientRect();
                    const nx = Math.max(4, Math.min(92, ((info.point.x - rect.left) / rect.width) * 100));
                    const ny = Math.max(4, Math.min(92, ((info.point.y - rect.top) / rect.height) * 100));
                    setStars((p) => p.map((s) => s.id === star.id ? { ...s, x: nx, y: ny } : s));
                  }}
                >
                  <div className="relative group">
                    {star.preview ? (
                      <img src={star.preview} alt="" className="w-16 h-16 rounded-full object-cover ring-2 ring-white/20 shadow-lg" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-white/10 grid place-items-center text-[10px] text-neutral-400 ring-2 ring-white/20">file</div>
                    )}
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full" style={{ background: accent, boxShadow: `0 0 12px ${accent}` }} />
                    <button
                      onClick={() => setStars((p) => p.filter((s) => s.id !== star.id))}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-black/70 text-[10px] text-white opacity-0 group-hover:opacity-100 transition"
                    >
                      ×
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {stars.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm">stars appear here</div>
            )}
          </div>

          <AnimatePresence>
            {stars.map((star) => (
              <motion.div
                key={`note-${star.id}`}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 mb-2"
              >
                <span className="text-xs text-neutral-500 w-28 truncate">{star.file.name}</span>
                <input
                  value={star.note}
                  onChange={(e) => setStars((p) => p.map((s) => s.id === star.id ? { ...s, note: e.target.value } : s))}
                  placeholder="note for this star"
                  className="flex-1 bg-black/20 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
                <span className="text-[11px] text-neutral-500">{star.status}</span>
                {star.link && (
                  <button onClick={() => navigate('share', star.link!.split('/').pop() || '')} className="text-[11px] text-cyan-400">link</button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !stars.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-4"
            style={{ background: accent }}
          >
            {busy ? 'Mapping…' : stars.length ? `Map ${stars.length} star${stars.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
