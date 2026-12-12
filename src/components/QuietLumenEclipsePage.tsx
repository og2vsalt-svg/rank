import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  angle: number;
};

export default function QuietLumenEclipsePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedTitle, setSharedTitle] = useState('Quiet Eclipse');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next: Item[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      angle: (i * 37) % 360,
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
          meta: { desk: 'quietlumeneclipse', sharedTitle: sharedTitle.trim() || null },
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
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 relative overflow-hidden min-h-[60vh]"
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at 50% 40%, ${accent}15, transparent 60%)` }} />
          <p className="text-[13px] font-medium tracking-wide mb-2 text-center" style={{ color: accent }}>Quiet Lumen Eclipse</p>
          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            className="w-full text-center text-4xl font-semibold tracking-tight mb-3 text-white bg-transparent border-0 focus:outline-none placeholder:text-neutral-600"
            placeholder="Shared eclipse title"
          />
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 text-center max-w-lg mx-auto">
            Drop local files into a living eclipse of overlapping frosted glass cards that gently expand with soft Apple-style springs. Shared title at the heart, per-file quiet notes, live image previews, cool accent. Soft size warnings only. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault.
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
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/30 transition bg-black/20 mx-auto max-w-md"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the eclipse</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <div className="flex items-center justify-center gap-3 mb-8">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Eclipse accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 text-center">{warn}</p>}

          <div className="relative h-[420px] mx-auto max-w-lg">
            <AnimatePresence>
              {items.map((item, idx) => {
                const radius = 80 + (idx % 4) * 40;
                const x = Math.cos((item.angle * Math.PI) / 180) * radius;
                const y = Math.sin((item.angle * Math.PI) / 180) * radius * 0.7;
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.6, x: 0, y: 0 }}
                    animate={{ opacity: 1, scale: 1, x, y }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 16, delay: idx * 0.04 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glass rounded-3xl p-4 w-44 border border-white/5 shadow-2xl"
                    style={{ zIndex: items.length - idx }}
                  >
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-full h-24 rounded-2xl object-cover mb-2" />
                    ) : (
                      <div className="w-full h-24 rounded-2xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-2">file</div>
                    )}
                    <p className="text-xs font-medium truncate text-white">{item.file.name}</p>
                    <p className="text-[10px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                      placeholder="quiet note"
                      className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none mt-1"
                    />
                    {item.link && (
                      <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-[10px] text-cyan-400 truncate block mt-1 text-left w-full">{item.link}</button>
                    )}
                    {item.error && <p className="text-[10px] text-red-400 mt-0.5">{item.error}</p>}
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white"
                    >
                      ×
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full max-w-sm mx-auto block rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-8"
            style={{ background: accent }}
          >
            {busy ? 'Eclipsing…' : items.length ? `Eclipse ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
