import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Cell = {
  file: File;
  preview: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  caption: string;
};

export default function SilkCollagePage() {
  const { navigate } = useRouter();
  const [cells, setCells] = useState<Cell[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addImages = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 32_000_000 ? 'Large collage — browser may slow while arranging. No hard limits.' : null);
    const next: Cell[] = arr.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      caption: '',
    }));
    setCells((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!cells.length || busy) return;
    setBusy(true);
    for (const cell of cells) {
      if (cell.status === 'done') continue;
      setCells((p) => p.map((c) => c.id === cell.id ? { ...c, status: 'uploading' } : c));
      try {
        const caption = [title.trim(), cell.caption.trim()].filter(Boolean).join(' · ') || cell.file.name;
        const res = await publishLocalFile(cell.file, {
          caption,
          color: accent,
          cardTitle: title.trim() || 'Silk Collage',
          meta: { desk: 'silkcollage', title: title.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setCells((p) => p.map((c) =>
          c.id === cell.id
            ? { ...c, status: res.ok ? 'done' : 'error', link }
            : c
        ));
      } catch {
        setCells((p) => p.map((c) => c.id === cell.id ? { ...c, status: 'error' } : c));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Silk Collage</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet collage.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Arrange local images into a soft collage. Shared title, per-cell notes, staggered Apple springs, live Discord-ready links. Soft size warnings only — never hard limits. Human-crafted.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addImages(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/20 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop images for the collage</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files && addImages(e.target.files)}
            />
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional collage title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/20 transition"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            <AnimatePresence>
              {cells.map((cell, idx) => (
                <motion.div
                  key={cell.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20, delay: idx * 0.03 }}
                  className="glass rounded-2xl overflow-hidden border border-white/5 relative group"
                >
                  <img src={cell.preview} alt="" className="w-full h-32 object-cover" />
                  <div className="p-3">
                    <p className="text-xs truncate text-neutral-300">{cell.file.name}</p>
                    <p className="text-[10px] text-neutral-500">{cell.status}</p>
                    {cell.link && (
                      <button onClick={() => navigate('share', cell.link!.split('/').pop() || '')} className="text-[10px] text-[#0A84FF] truncate block mt-1 text-left">{cell.link}</button>
                    )}
                    <input
                      value={cell.caption}
                      onChange={(e) => setCells((p) => p.map((c) => c.id === cell.id ? { ...c, caption: e.target.value } : c))}
                      placeholder="note"
                      className="w-full bg-black/40 border border-white/5 rounded-lg px-2 py-1 text-[10px] text-white mt-2 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => setCells((p) => p.filter((c) => c.id !== cell.id))}
                    className="absolute top-2 right-2 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !cells.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Weaving…' : cells.length ? `Share collage (${cells.length})` : 'Add images first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
