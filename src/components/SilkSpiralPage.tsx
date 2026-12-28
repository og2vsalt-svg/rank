import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function SilkSpiralPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#AF52DE');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const spiralRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => setRecent([]));
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large spiral may feel slow while uploading. No hard limits — only a soft note.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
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
        const fullCaption = [title.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption: fullCaption,
          color,
          cardTitle: title.trim() || 'Silk Spiral',
          meta: { desk: 'silkspiral', accent: color },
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
    listPublicShares(6).then(setRecent).catch(() => {});
  };

  const spiralPositions = items.map((_, i) => {
    const angle = (i * 137.5 * Math.PI) / 180; // golden angle for natural spiral
    const radius = 40 + i * 18;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  });

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-2">Silk Spiral</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Orbital file spiral.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Arrange local files in a quiet spiral. Soft size warnings only. Every share ships with polished Discord embeds.
          </p>

          <div className="flex items-center gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared spiral title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-2xl px-4 py-3">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-6 rounded cursor-pointer bg-transparent border-0" />
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#AF52DE]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the spiral</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div ref={spiralRef} className="relative h-[520px] md:h-[640px] mb-8 mx-auto max-w-lg">
            <AnimatePresence>
              {items.map((item, index) => {
                const pos = spiralPositions[index] || { x: 0, y: 0 };
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8, x: pos.x, y: pos.y }}
                    animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20, delay: index * 0.04 }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 glass rounded-2xl p-3 border border-white/5 flex flex-col gap-2 shadow-lg"
                    style={{ zIndex: items.length - index }}
                  >
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-full h-20 object-cover rounded-xl" />
                    ) : (
                      <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && (
                        <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-[9px] text-[#AF52DE] truncate block mt-0.5 text-left">{item.link}</button>
                      )}
                      {item.error && <p className="text-[9px] text-red-400 mt-0.5">{item.error}</p>}
                    </div>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                      placeholder="Note"
                      className="w-full bg-black/20 border border-white/5 rounded-lg px-2 py-1 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                    />
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="text-[9px] text-neutral-500 hover:text-white self-end"
                    >
                      remove
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {items.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">
                Spiral awaits files
              </div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl"
            style={{ background: color }}
          >
            {busy ? 'Spinning spiral…' : items.length ? `Share spiral (${items.length})` : 'Drop files first'}
          </motion.button>
        </motion.div>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, type: 'spring', stiffness: 100, damping: 20 }}
            className="mt-12"
          >
            <p className="text-[13px] text-neutral-500 mb-4 tracking-wide">Recent spiral arrivals</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recent.map((share) => (
                <button
                  key={share.id}
                  onClick={() => navigate('share', share.id)}
                  className="text-left glass rounded-2xl px-4 py-3 flex items-center justify-between hover:bg-white/5 transition border border-white/5"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{share.cardTitle || share.name || 'Untitled'}</p>
                    <p className="text-xs text-neutral-500">{share.caption || `${(share.size / 1024 / 1024).toFixed(1)} MB`}</p>
                  </div>
                  <span className="text-xs text-[#AF52DE]">view</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
