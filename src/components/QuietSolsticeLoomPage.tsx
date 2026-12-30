import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file: File;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietSolsticeLoomPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower on the loom. No hard limits.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => (i.id === item.id ? { ...i, status: 'uploading' } : i)));
      try {
        const fullCaption =
          [caption.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption: fullCaption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietsolsticelo om', type: 'loom' },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p) =>
          p.map((i) =>
            i.id === item.id
              ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
              : i,
          ),
        );
      } catch (e: any) {
        setItems((p) =>
          p.map((i) => (i.id === item.id ? { ...i, status: 'error', error: e.message } : i)),
        );
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 78, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20"
            style={{ background: accent }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>
            Quiet Solstice Loom
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">
            Radial threads of light.
          </h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files onto a quiet solstice loom. Each file becomes a soft radial thread with
            gentle rotational Apple spring lifts. Shared caption, living accent, per-item notes,
            soft size warnings only — never hard limits. Polished Discord embeds on every link.
            Distinct radial loom arrangement, human-crafted.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('ring-2');
              e.currentTarget.style.setProperty('--tw-ring-color', `${accent}4d`);
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-full aspect-square max-w-[280px] mx-auto grid place-items-center text-center mb-8 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <div className="absolute inset-6 rounded-full border border-white/5 pointer-events-none" />
            <div className="absolute inset-12 rounded-full border border-white/5 pointer-events-none" />
            <div>
              <p className="text-neutral-300 text-[15px]">Drop onto the loom</p>
              <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared loom caption"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/20 transition"
          />

          <div className="flex items-center gap-3 mb-6">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-9 h-9 rounded-full cursor-pointer border-0"
            />
            <span className="text-[13px] text-neutral-500">Living accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, rotate: -8, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, rotate: 0, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, rotate: 4 }}
                transition={{
                  type: 'spring',
                  stiffness: 150,
                  damping: 18,
                  delay: idx * 0.035,
                }}
                className="glass rounded-2xl p-4 flex items-center gap-4 mb-3 border border-white/5"
              >
                <div
                  className="w-12 h-12 rounded-full grid place-items-center text-[11px] text-neutral-500 shrink-0"
                  style={{ background: `${accent}22`, border: `1px solid ${accent}44` }}
                >
                  thread
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">
                    {(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}
                  </p>
                  <input
                    value={item.note}
                    onChange={(e) =>
                      setItems((p) =>
                        p.map((i) => (i.id === item.id ? { ...i, note: e.target.value } : i)),
                      )
                    }
                    placeholder="Optional note"
                    className="mt-1.5 w-full bg-transparent border-b border-white/10 text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none focus:border-white/25 py-0.5"
                  />
                  {item.link && (
                    <button
                      onClick={() => navigate('share', item.link!.split('/').pop() || '')}
                      className="text-xs text-blue-400 truncate block mt-1 text-left"
                    >
                      {item.link}
                    </button>
                  )}
                  {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                </div>
                <button
                  onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                  className="text-xs text-neutral-500 hover:text-white px-2"
                >
                  remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy
              ? 'Spinning threads…'
              : items.length
                ? `Loom ${items.length} file${items.length === 1 ? '' : 's'}`
                : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
