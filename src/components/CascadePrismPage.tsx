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

export default function CascadePrismPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => setRecent([]));
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large drops may feel slow while uploading. No hard limits — only a soft note.' : null);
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
          cardTitle: title.trim() || 'Cascade Prism',
          meta: { desk: 'cascadeprism', accent: color },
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

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 75, damping: 19 }}
          className="glass rounded-[38px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Cascade Prism</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Falling light layers.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a quiet vertical cascade of prism layers. Soft size warnings only. Every share ships with polished Discord embeds. Upload to the public database.
          </p>

          <div className="flex items-center gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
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
            className="border-2 border-dashed border-white/15 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the cascade</p>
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

          <div className="space-y-[-12px] mb-8">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 30, scale: 0.95, rotateX: 8 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 19, delay: index * 0.05 }}
                  className="glass rounded-2xl p-4 flex flex-col gap-3 border border-white/10 shadow-lg relative"
                  style={{ zIndex: items.length - index }}
                >
                  <div className="flex items-center gap-4">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && (
                        <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-[#5AC8FA] truncate block mt-0.5 text-left">{item.link}</button>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                    </div>
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="text-xs text-neutral-500 hover:text-white px-2"
                    >
                      remove
                    </button>
                  </div>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                    placeholder="Optional note"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: color }}
          >
            {busy ? 'Cascading…' : items.length ? `Share ${items.length} to the prism` : 'Drop files first'}
          </motion.button>
        </motion.div>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, type: 'spring', stiffness: 90, damping: 18 }}
            className="mt-12"
          >
            <p className="text-[13px] text-neutral-500 mb-4 tracking-wide">Recent public cascade arrivals</p>
            <div className="space-y-2">
              {recent.map((share) => (
                <button
                  key={share.id}
                  onClick={() => navigate('share', share.id)}
                  className="w-full text-left glass rounded-2xl px-4 py-3 flex items-center justify-between hover:bg-white/5 transition border border-white/5"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{share.cardTitle || share.name || 'Untitled'}</p>
                    <p className="text-xs text-neutral-500">{share.caption || `${(share.size / 1024 / 1024).toFixed(1)} MB`}</p>
                  </div>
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
