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
  angle: number;
};

export default function AetherConstellationPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(5).then(setRecent).catch(() => setRecent([]));
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 90_000_000 ? 'Large constellations may orbit slowly. Soft note only — no hard limits.' : null);
    const next: Item[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      angle: (i / Math.max(arr.length, 1)) * 360,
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
          cardTitle: title.trim() || 'Aether Constellation',
          meta: { desk: 'aetherconstellation', accent: color },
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
    listPublicShares(5).then(setRecent).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <motion.div
            className="absolute -left-32 -bottom-32 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: color }}
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Aether Constellation</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Orbital file hosting.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living constellation. Shared title, living accent, staggered Apple springs. Soft size warnings only. Every share link ships with polished Discord embeds.
          </p>

          <div className="flex items-center gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Constellation title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-2xl px-4 py-3">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-6 rounded cursor-pointer bg-transparent border-0" />
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-14 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the constellation</p>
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

          <div className="relative h-48 mb-8 flex items-center justify-center">
            <AnimatePresence>
              {items.map((item, index) => {
                const rad = (item.angle * Math.PI) / 180;
                const x = Math.cos(rad) * 80;
                const y = Math.sin(rad) * 80;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1, x, y }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18, delay: index * 0.05 }}
                    className="absolute glass rounded-xl p-2 w-20 text-center border border-white/5"
                  >
                    {item.preview ? <img src={item.preview} className="w-full h-10 object-cover rounded" /> : <div className="h-10 grid place-items-center text-[9px]">file</div>}
                    <p className="text-[9px] truncate">{item.file.name}</p>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id + '-row'}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl p-3 flex items-center gap-3 mb-2 border border-white/5"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate text-white">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">{item.status} · {(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  {item.link && <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-[#5AC8FA] truncate">{item.link}</button>}
                  {item.error && <p className="text-xs text-red-400">{item.error}</p>}
                </div>
                <input
                  value={item.note}
                  onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                  placeholder="note"
                  className="w-32 bg-black/20 border border-white/5 rounded-lg px-2 py-1 text-xs"
                />
                <button onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))} className="text-xs text-neutral-500">remove</button>
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6"
            style={{ background: color }}
          >
            {busy ? 'Aligning…' : items.length ? `Share constellation (${items.length})` : 'Drop files first'}
          </motion.button>
        </motion.div>

        {recent.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-12">
            <p className="text-[13px] text-neutral-500 mb-4">Recent arrivals</p>
            <div className="space-y-2">
              {recent.map((share) => (
                <button key={share.id} onClick={() => navigate('share', share.id)} className="w-full text-left glass rounded-2xl px-4 py-3 flex justify-between hover:bg-white/5">
                  <span className="text-sm truncate">{share.cardTitle || share.name}</span>
                  <span className="text-xs text-[#5AC8FA]">view</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
