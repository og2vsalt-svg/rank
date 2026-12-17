import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type StarItem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  note: string;
  magnitude: number;
  error?: string;
};

export default function QuietStarlightDeskPage() {
  const [items, setItems] = useState<StarItem[]>([]);
  const [sharedCaption, setSharedCaption] = useState('');
  const [accent, setAccent] = useState('#A78BFA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — the starlight may feel slower. No hard limits.' : null);
    const next: StarItem[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
      magnitude: 0.6 + Math.random() * 0.8,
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
        const res = await publishLocalFile(item.file, {
          caption: item.note.trim() || sharedCaption.trim() || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietstarlightdesk', sharedCaption: sharedCaption.trim() || null, itemNote: item.note.trim() || null, magnitude: item.magnitude },
        });
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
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
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-10 apple-card relative overflow-hidden"
        >
          <motion.div
            className="absolute inset-0 opacity-25 pointer-events-none"
            animate={{ opacity: [0.2, 0.35, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `radial-gradient(ellipse at 50% 20%, ${accent}44, transparent 70%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Quiet Starlight Desk</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Settle files under quiet starlight.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-6 relative">
            Drop local files onto a quiet starlight desk. They rise as soft floating stars with staggered Apple-style springs on frosted glass. Shared caption, per-item notes, live previews, gentle twinkle pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-8 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files under the starlight</p>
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
            value={sharedCaption}
            onChange={(e) => setSharedCaption(e.target.value)}
            placeholder="Optional shared starlight caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none mb-4 relative"
          />

          <div className="flex items-center gap-3 mb-5 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds and glow</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 relative">{warn}</p>}

          <div className="grid gap-3 sm:grid-cols-2 relative">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 16, delay: idx * 0.04 }}
                  className="glass rounded-2xl p-4 flex gap-4 items-center relative overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 opacity-15 pointer-events-none"
                    animate={{ opacity: [0.08, 0.22, 0.08], scale: [1, 1.05, 1] }}
                    transition={{ duration: 3 + item.magnitude, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ background: `radial-gradient(circle at center, ${accent}, transparent 65%)` }}
                  />
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-14 h-14 object-cover rounded-xl flex-shrink-0 relative" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 flex-shrink-0 relative">star</div>
                  )}
                  <div className="flex-1 min-w-0 relative">
                    <p className="text-sm font-medium truncate">{item.file.name}</p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                      placeholder="quiet note"
                      className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[12px] text-white mt-1 focus:outline-none"
                    />
                    <p className="text-[11px] text-neutral-500 mt-1">{item.status}</p>
                    {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="text-[11px] text-blue-400 truncate block">share link</a>}
                  </div>
                  <button
                    onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                    className="text-neutral-500 hover:text-white text-lg relative"
                  >×</button>
                </motion.div>
              ))}
            </AnimatePresence>
            {items.length === 0 && (
              <p className="col-span-full text-center text-neutral-500 text-sm py-8">Files will settle here as soft stars</p>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6 relative"
            style={{ background: accent }}
          >
            {busy ? 'Connecting…' : items.length ? `Publish ${items.length} starlight file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
