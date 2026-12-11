import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Cloud = {
  file: File;
  preview?: string;
  id: string;
  angle: number;
  radius: number;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietLumenNebulaPage() {
  const { navigate } = useRouter();
  const [clouds, setClouds] = useState<Cloud[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large nebula — may feel slower while mapping. No hard limits.' : null);
    const next: Cloud[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      angle: (i * 37) % 360,
      radius: 28 + (i % 4) * 12 + Math.random() * 8,
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setClouds((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!clouds.length || busy) return;
    setBusy(true);
    for (const cloud of clouds) {
      if (cloud.status === 'done') continue;
      setClouds((p) => p.map((c) => c.id === cloud.id ? { ...c, status: 'uploading' } : c));
      try {
        const caption = [sharedNote.trim(), cloud.note.trim()].filter(Boolean).join(' · ') || cloud.file.name;
        const res = await publishLocalFile(cloud.file, {
          caption,
          color: accent,
          cardTitle: cloud.file.name,
          meta: { desk: 'quietlumennebula', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setClouds((p) => p.map((c) =>
          c.id === cloud.id
            ? { ...c, status: res.ok ? 'done' : 'error', link, error: res.error }
            : c
        ));
      } catch (e: any) {
        setClouds((p) => p.map((c) => c.id === cloud.id ? { ...c, status: 'error', error: e.message } : c));
      }
    }
    setBusy(false);
  };

  const toPosition = (angle: number, radius: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      left: `calc(50% + ${Math.cos(rad) * radius}% - 56px)`,
      top: `calc(50% + ${Math.sin(rad) * radius * 0.7}% - 40px)`,
    };
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#BF5AF2]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Nebula</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Soft cosmic clouds.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files. They settle into a living nebula of frosted glass cards that gently orbit with soft Apple-style springs. Shared title, per-cloud quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted throughout.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-[#BF5AF2]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to seed the nebula</p>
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
            placeholder="Optional shared nebula title"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Cool accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div
            ref={canvasRef}
            className="relative w-full h-[480px] bg-black/40 rounded-3xl border border-white/5 overflow-hidden mb-6"
          >
            <AnimatePresence>
              {clouds.map((cloud) => {
                const pos = toPosition(cloud.angle, cloud.radius);
                return (
                  <motion.div
                    key={cloud.id}
                    drag
                    dragConstraints={canvasRef}
                    dragElastic={0.12}
                    dragMomentum={false}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.4 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                    style={pos}
                    className="absolute w-28 cursor-grab active:cursor-grabbing"
                  >
                    <div className="glass rounded-2xl p-2 border border-white/10 shadow-xl">
                      {cloud.preview ? (
                        <img src={cloud.preview} alt="" className="w-full h-14 rounded-xl object-cover" />
                      ) : (
                        <div className="w-full h-14 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                      )}
                      <p className="text-[10px] truncate mt-1 text-white">{cloud.file.name}</p>
                      <p className="text-[9px] text-neutral-500">{cloud.status}</p>
                      {cloud.link && (
                        <button onClick={(e) => { e.stopPropagation(); navigate('share', cloud.link!.split('/').pop() || ''); }} className="text-[9px] text-purple-400 truncate block text-left">link</button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {clouds.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm pointer-events-none">
                Clouds will swirl here
              </div>
            )}
          </div>

          <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
            {clouds.map((cloud) => (
              <div key={cloud.id} className="flex items-center gap-2 text-xs">
                <input
                  value={cloud.note}
                  onChange={(e) => setClouds((p) => p.map((c) => c.id === cloud.id ? { ...c, note: e.target.value } : c))}
                  placeholder="Quiet note for this cloud"
                  className="flex-1 bg-black/20 border border-white/5 rounded-xl px-3 py-1.5 text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
                <button
                  onClick={() => setClouds((p) => p.filter((c) => c.id !== cloud.id))}
                  className="text-neutral-500 hover:text-white px-2"
                >
                  remove
                </button>
              </div>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !clouds.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : clouds.length ? `Publish ${clouds.length} cloud${clouds.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
