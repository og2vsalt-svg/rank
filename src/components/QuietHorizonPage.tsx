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
  created: number;
};

export default function QuietHorizonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(8).then(setRecent).catch(() => setRecent([]));
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 50_000_000 ? 'Large drops may feel slow while uploading. No hard limits — only a soft note.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      created: Date.now(),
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
          cardTitle: title.trim() || 'Quiet Horizon',
          meta: { desk: 'quiethorizon', accent: color },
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
    listPublicShares(8).then(setRecent).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Quiet Horizon</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">A soft line of arrivals.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-xl mx-auto">
            Drop local files into a quiet horizontal horizon. Soft size warnings only. Every share ships with polished Discord embeds.
          </p>
        </motion.div>

        <div className="flex items-center gap-4 mb-8 max-w-xl mx-auto">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Horizon caption"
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
          className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-8 cursor-pointer hover:border-white/30 transition bg-black/20 max-w-xl mx-auto"
        >
          <p className="text-neutral-300 text-[15px]">Drop into the horizon</p>
          <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        {warn && <p className="text-[13px] text-amber-300/80 mb-6 text-center">{warn}</p>}

        <div className="relative">
          <div className="absolute left-0 right-0 top-1/2 h-px bg-white/10 -translate-y-1/2" />
          <div className="flex gap-6 overflow-x-auto pb-4 pt-8 px-2 snap-x">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: index * 0.04 }}
                  className="glass rounded-2xl p-4 min-w-[240px] snap-start border border-white/5 relative"
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full" style={{ background: color }} />
                  <div className="flex items-center gap-3 mb-3">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-10 h-10 rounded-xl object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                    </div>
                  </div>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                    placeholder="Soft note"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 mb-3"
                  />
                  {item.link && (
                    <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-[#5AC8FA] truncate block text-left">{item.link}</button>
                  )}
                  {item.error && <p className="text-xs text-red-400 mt-1">{item.error}</p>}
                  <button
                    onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                    className="absolute top-2 right-2 text-xs text-neutral-500 hover:text-white"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.02 }}
          onClick={publish}
          disabled={busy || !items.length}
          className="w-full max-w-xs mx-auto block rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-8"
          style={{ background: color }}
        >
          {busy ? 'Placing on the horizon…' : items.length ? `Share ${items.length} quietly` : 'Drop files first'}
        </motion.button>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 90, damping: 18 }}
            className="mt-16"
          >
            <p className="text-[13px] text-neutral-500 mb-4 tracking-wide text-center">Recent horizon arrivals</p>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {recent.map((share) => (
                <button
                  key={share.id}
                  onClick={() => navigate('share', share.id)}
                  className="glass rounded-2xl px-4 py-3 min-w-[200px] text-left hover:bg-white/5 transition border border-white/5"
                >
                  <p className="text-sm text-white truncate">{share.cardTitle || share.name || 'Untitled'}</p>
                  <p className="text-xs text-neutral-500 mt-1">{share.caption || `${(share.size / 1024 / 1024).toFixed(1)} MB`}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
