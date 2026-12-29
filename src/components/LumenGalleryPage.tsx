import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenGalleryPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [warn, setWarn] = useState('');
  const [accent, setAccent] = useState('#0A84FF');

  const load = useCallback(async () => {
    setLoading(true);
    const all = await listPublicShares(48);
    const images = all.filter((s) => s.type?.startsWith('image/') && s.fileUrl);
    setShares(images);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onDrop = async (e: React.DragEvent | React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const files = 'dataTransfer' in e ? Array.from(e.dataTransfer.files) : Array.from((e.target as HTMLInputElement).files || []);
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (!images.length) {
      setWarn('Only images settle into the gallery.');
      return;
    }
    setUploading(true);
    setWarn('');
    for (const file of images.slice(0, 4)) {
      if (file.size > 40 * 1024 * 1024) setWarn('Large image. The browser may feel slow while it sends. No hard limit.');
      const res = await publishLocalFile(file, { caption: 'lumen gallery drop', color: accent, author: 'gallery' });
      if (!res.ok) setWarn(res.error || 'quiet upload issue');
    }
    setUploading(false);
    load();
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] tracking-wide mb-2" style={{ color: accent }}>lumen gallery</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Quiet light.</h1>
          <p className="text-neutral-400 mt-2 max-w-xl mx-auto">Recent image shares cascade with staggered Apple springs. Drop local images. Soft size warnings only. Every link ships with polished Discord embeds.</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" title="living accent" />
            <span className="text-xs text-neutral-500">living accent</span>
          </div>
        </motion.div>

        <motion.div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="glass rounded-[42px] p-10 mb-12 text-center border-2 border-dashed border-white/10 hover:border-white/20 transition"
          whileHover={{ scale: 1.005 }}
        >
          <p className="text-neutral-300 mb-2">Drop images here or click to choose</p>
          <input type="file" accept="image/*" multiple onChange={onDrop} className="hidden" id="gallery-drop" />
          <label htmlFor="gallery-drop" className="inline-block px-6 py-3 rounded-full text-sm font-medium text-white cursor-pointer" style={{ background: accent }}>
            {uploading ? 'settling…' : 'choose images'}
          </label>
          {warn && <p className="text-xs text-amber-400 mt-3">{warn}</p>}
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening gallery…</div>
        ) : shares.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">No images yet. Drop the first quiet light.</div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            <AnimatePresence>
              {shares.map((s, i) => (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ delay: Math.min(i * 0.03, 0.5), type: 'spring', stiffness: 140, damping: 20 }}
                  className="break-inside-avoid glass rounded-3xl overflow-hidden border border-white/5 hover:border-white/15 transition cursor-pointer"
                  onClick={() => navigate('share', s.id)}
                >
                  <img src={s.fileUrl} alt={s.name || ''} className="w-full object-cover max-h-80" />
                  <div className="p-4">
                    <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                    <p className="text-xs text-neutral-500 mt-1">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                    {s.caption && <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{s.caption}</p>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
