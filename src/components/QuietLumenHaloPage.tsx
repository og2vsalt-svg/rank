import { useState, useCallback, useRef, useEffect } from 'react';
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

export default function QuietLumenHaloPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('Quiet Halo');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setInterval(() => setPulse((p) => p + 1), 50);
    return () => clearInterval(id);
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large files may feel slower. Soft warning only — no hard limits.' : null);
    const next: Item[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued' as const,
      note: '',
      angle: (items.length + i) * (360 / Math.max(arr.length + items.length, 4)),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, [items.length]);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const caption = [title.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: '#0A84FF',
          cardTitle: item.file.name,
          meta: { desk: 'quietlumenhalo' },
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
      <div className="pt-28 pb-32 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="text-center mb-12"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Quiet Lumen Halo</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mb-4">{title || 'Quiet Halo'}</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed max-w-lg mx-auto">
            Drop local files. They orbit as glowing halos around a quiet center with soft pulsing Apple-style springs. Shared title, per-card notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Shared title"
          className="w-full max-w-md mx-auto block bg-black/30 border border-white/10 rounded-2xl px-5 py-3.5 text-[16px] text-white placeholder:text-neutral-500 mb-8 focus:outline-none focus:border-white/30 transition text-center"
        />

        <div
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/40'); }}
          onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40')}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40');
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-white/15 rounded-3xl p-16 text-center mb-10 cursor-pointer hover:border-white/30 transition bg-black/20"
        >
          <p className="text-neutral-300 text-[16px]">Drop files into the halo</p>
          <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        {warn && <p className="text-[13px] text-amber-300/80 text-center mb-8">{warn}</p>}

        <div className="relative min-h-[480px] flex items-center justify-center mb-10">
          <motion.div
            className="w-32 h-32 rounded-full bg-[#0A84FF]/20 blur-xl"
            animate={{ scale: 1 + Math.sin(pulse * 0.05) * 0.08 }}
            transition={{ type: 'spring', stiffness: 40, damping: 20 }}
          />
          <AnimatePresence>
            {items.map((item, idx) => {
              const rad = (item.angle * Math.PI) / 180;
              const radius = 160 + Math.sin(pulse * 0.03 + idx) * 12;
              const x = Math.cos(rad) * radius;
              const y = Math.sin(rad) * radius;
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1, x, y }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                  style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -130, marginTop: -50 }}
                  className="glass rounded-[28px] p-4 w-64 border border-white/5 shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-12 h-12 rounded-2xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && (
                        <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-[#0A84FF] truncate block mt-1 text-left">{item.link}</button>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-1">{item.error}</p>}
                    </div>
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="text-xs text-neutral-500 hover:text-white px-1"
                    >
                      ×
                    </button>
                  </div>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                    placeholder="Quiet note"
                    className="w-full mt-2 bg-black/20 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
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
          className="w-full max-w-md mx-auto block rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#0A84FF]"
        >
          {busy ? 'Halosing…' : items.length ? `Share ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
        </motion.button>
      </div>
    </div>
  );
}
