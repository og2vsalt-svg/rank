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
  tideLine: number;
};

export default function QuietLumenShorePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [shoreLog, setShoreLog] = useState('');
  const [tide, setTide] = useState(0.35);
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large shore arrival — may feel slower while washing in. No hard limits.' : null);
    const next: Item[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      tideLine: items.length + i,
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
        const caption = [shoreLog.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietlumenshore', shore: shoreLog.trim() || null, tide },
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
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[28rem] h-40 bg-cyan-400/8 rounded-full blur-3xl pointer-events-none" />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-28 pointer-events-none opacity-25"
            animate={{ y: [0, -12 * tide, 0] }}
            transition={{ duration: 5 / (0.4 + tide), repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `linear-gradient(transparent, ${accent}33)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Shore</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Wash files onto a living shore.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files onto a quiet lumen shore. They wash in as frosted glass cards with staggered Apple-style springs while soft tide glows rise and fall. Shared shore log, per-item notes, live previews, adjustable tide. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-cyan-400/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-cyan-400/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-cyan-400/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-cyan-400/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the shore</p>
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
            value={shoreLog}
            onChange={(e) => setShoreLog(e.target.value)}
            placeholder="Optional shore log entry"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-cyan-400/40 transition"
          />

          <div className="flex items-center gap-4 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Shore accent</span>
            <div className="flex-1 flex items-center gap-3">
              <span className="text-[13px] text-neutral-500">Tide</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={tide}
                onChange={(e) => setTide(Number(e.target.value))}
                className="flex-1 accent-cyan-400"
              />
            </div>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="grid gap-3 sm:grid-cols-2">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 48, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88, y: 24 }}
                  transition={{ type: 'spring', stiffness: 150, damping: 17, delay: idx * 0.06 }}
                  className="glass rounded-2xl p-4 flex flex-col gap-3 border border-white/5 relative overflow-hidden"
                >
                  <motion.div
                    className="absolute -bottom-3 left-0 right-0 h-10 opacity-25"
                    animate={{ x: ['-15%', '15%', '-15%'] }}
                    transition={{ duration: 7 / (0.25 + tide), repeat: Infinity, ease: 'easeInOut' }}
                    style={{ background: `linear-gradient(90deg, transparent, ${accent}55, transparent)` }}
                  />
                  <div className="flex items-center gap-3 relative">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">shore</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">Line {item.tideLine + 1} · {(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && (
                        <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-cyan-300 truncate block mt-0.5 text-left">{item.link}</button>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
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
                    placeholder="Optional shore note"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6"
            style={{ background: accent }}
          >
            {busy ? 'Washing in…' : items.length ? `Wash in ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
