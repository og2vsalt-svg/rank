import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type Crystal = {
  file: File;
  preview?: string;
  id: string;
  note: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  angle: number;
};

export default function QuietCrystalOrbitPage() {
  const [crystals, setCrystals] = useState<Crystal[]>([]);
  const [title, setTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — uploads may feel slower. No hard limits.' : null);
    const next: Crystal[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      note: '',
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      angle: (i * 37) % 360,
    }));
    setCrystals((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!crystals.length || busy) return;
    setBusy(true);
    for (const crystal of crystals) {
      if (crystal.status === 'done') continue;
      setCrystals((p) => p.map((i) => i.id === crystal.id ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(crystal.file, {
          caption: crystal.note.trim() || sharedNote.trim() || crystal.file.name,
          color: accent,
          cardTitle: title.trim() || crystal.file.name,
          meta: { desk: 'quietcrystalorbit', sharedTitle: title.trim() || null, sharedNote: sharedNote.trim() || null, crystalNote: crystal.note.trim() || null, angle: crystal.angle },
        });
        setCrystals((p) => p.map((i) =>
          i.id === crystal.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
            : i
        ));
      } catch (e: any) {
        setCrystals((p) => p.map((i) => i.id === crystal.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Crystal Orbit</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Orbit files as quiet crystals.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files. They settle into a living orbit with soft Apple-style springs. Individual quiet notes, shared title and cool accent. Soft size warnings only — never hard limits. Every share link carries a polished Discord embed. Different from the pure file vault.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-white/20'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-white/20')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-white/20');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-14 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files here</p>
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
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional shared title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition"
          />

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared quiet note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative h-64 mb-8 rounded-3xl bg-black/20 overflow-hidden">
            <AnimatePresence>
              {crystals.map((c, idx) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 90, damping: 16, delay: idx * 0.05 }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{
                    transform: `rotate(${c.angle}deg) translateY(-90px) rotate(-${c.angle}deg)`,
                  }}
                >
                  <div className="glass rounded-2xl p-2 w-20 text-center">
                    {c.preview ? (
                      <img src={c.preview} alt="" className="w-12 h-12 mx-auto rounded-lg object-cover" />
                    ) : (
                      <div className="w-12 h-12 mx-auto rounded-lg bg-white/10 grid place-items-center text-[10px] text-neutral-400">file</div>
                    )}
                    <p className="text-[10px] truncate mt-1 text-neutral-300">{c.file.name.slice(0, 10)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10" style={{ boxShadow: `0 0 40px ${accent}33` }} />
            </div>
          </div>

          <AnimatePresence>
            {crystals.map((crystal) => (
              <motion.div
                key={crystal.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3"
              >
                <div className="flex items-center gap-4">
                  {crystal.preview ? (
                    <img src={crystal.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{crystal.file.name}</p>
                    <p className="text-xs text-neutral-500">{(crystal.file.size / 1024 / 1024).toFixed(1)} MB · {crystal.status}</p>
                    {crystal.link && (
                      <a href={crystal.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 truncate block mt-0.5">{crystal.link}</a>
                    )}
                    {crystal.error && <p className="text-xs text-red-400 mt-0.5">{crystal.error}</p>}
                  </div>
                  <button
                    onClick={() => setCrystals((p) => p.filter((i) => i.id !== crystal.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    remove
                  </button>
                </div>
                <textarea
                  value={crystal.note}
                  onChange={(e) => setCrystals((p) => p.map((i) => i.id === crystal.id ? { ...i, note: e.target.value } : i))}
                  placeholder="Optional quiet note for this crystal"
                  rows={1}
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 transition resize-none"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !crystals.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : crystals.length ? `Publish ${crystals.length} crystal${crystals.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
