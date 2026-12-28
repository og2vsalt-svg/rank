import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

type AlbumItem = {
  file: File;
  preview: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  caption: string;
};

export default function SilkAlbumPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<AlbumItem[]>([]);
  const [albumTitle, setAlbumTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then((shares) => setRecent(shares.filter((s) => s.type?.startsWith('image/')))).catch(() => setRecent([]));
  }, []);

  const addImages = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 60_000_000 ? 'Large albums may take a moment to upload. Soft note only — no hard limits.' : null);
    const next: AlbumItem[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      caption: '',
      preview: URL.createObjectURL(file),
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
        const fullCaption = [albumTitle.trim(), item.caption.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption: fullCaption,
          color: accent,
          cardTitle: albumTitle.trim() || 'Silk Album',
          meta: { desk: 'silkalbum', accent, kind: 'album' },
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
    listPublicShares(6).then((shares) => setRecent(shares.filter((s) => s.type?.startsWith('image/')))).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Silk Album</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Quiet image collections.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Gather local photos into a refined album. Shared title, living accent, per-image captions, staggered Apple springs, live Discord-ready links. Soft size notes only.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 mb-8">
            <input
              value={albumTitle}
              onChange={(e) => setAlbumTitle(e.target.value)}
              placeholder="Album title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 w-fit">
              <span className="text-xs text-neutral-500 mr-1">accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-6 rounded cursor-pointer bg-transparent border-0" />
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40');
              if (e.dataTransfer.files.length) addImages(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-8 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop images into the album</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse · images only</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files && addImages(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-6">{warn}</p>}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 20, delay: index * 0.03 }}
                  className="glass rounded-2xl overflow-hidden border border-white/5"
                >
                  <div className="aspect-square relative">
                    <img src={item.preview} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="absolute top-2 right-2 text-[10px] bg-black/50 text-white px-2 py-0.5 rounded-full"
                    >
                      remove
                    </button>
                    {item.status !== 'queued' && (
                      <div className="absolute bottom-2 left-2 text-[10px] text-white/80">{item.status}</div>
                    )}
                  </div>
                  <div className="p-3">
                    <input
                      value={item.caption}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, caption: e.target.value } : i))}
                      placeholder="Caption"
                      className="w-full bg-transparent text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                    />
                    {item.link && (
                      <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-[10px] text-[#0A84FF] mt-1 block truncate">{item.link}</button>
                    )}
                    {item.error && <p className="text-[10px] text-red-400 mt-1">{item.error}</p>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Composing album…' : items.length ? `Publish ${items.length} image${items.length === 1 ? '' : 's'}` : 'Add images first'}
          </motion.button>
        </motion.div>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 90, damping: 20 }}
            className="mt-12"
          >
            <p className="text-[13px] text-neutral-500 mb-4 tracking-wide">Recent image arrivals</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {recent.map((share) => (
                <button
                  key={share.id}
                  onClick={() => navigate('share', share.id)}
                  className="text-left glass rounded-2xl overflow-hidden border border-white/5 hover:border-white/15 transition"
                >
                  {share.fileUrl && share.type?.startsWith('image/') ? (
                    <img src={share.fileUrl} alt="" className="w-full aspect-square object-cover" />
                  ) : (
                    <div className="w-full aspect-square bg-white/5" />
                  )}
                  <div className="p-3">
                    <p className="text-xs text-white truncate">{share.cardTitle || share.name || 'Untitled'}</p>
                    <p className="text-[10px] text-neutral-500 truncate">{share.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
