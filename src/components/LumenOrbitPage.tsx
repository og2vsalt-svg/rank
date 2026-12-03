import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenOrbitPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; url: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await listPublicShares(16);
      if (!cancelled) {
        setShares(list);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 8));
    const big = next.filter((f) => f.size > 40 * 1024 * 1024);
    if (big.length) {
      setWarns((w) => [...w, `${big.length} large file${big.length > 1 ? 's' : ''} — may feel slow while uploading. No hard limits.`]);
    }
  }, []);

  const publish = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    setLinks([]);
    setProgress(0);
    const results: { id: string; name: string; url: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'lumenorbit', accent },
        });
        if (res.ok && res.id) {
          results.push({ id: res.id, name: file.name, url: shareUrls(res.id).app });
        }
      } catch {}
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setLinks(results);
    setStatus(results.length ? 'done' : 'idle');
    setFiles([]);
    // refresh orbit
    const list = await listPublicShares(16);
    setShares(list);
  };

  const radius = 220;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Lumen Orbit</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Living constellation.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-lg mx-auto">
            Recent public shares orbit the center. Drop files into the core to publish. Soft size warnings only. Every link ships with polished Discord embeds.
          </p>
        </motion.div>

        <div className="relative mx-auto" style={{ width: 520, height: 520 }}>
          {/* orbit rings */}
          <div className="absolute inset-8 rounded-full border border-white/5" />
          <div className="absolute inset-16 rounded-full border border-white/5" />

          {/* center drop */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full glass border border-white/10 flex flex-col items-center justify-center cursor-pointer z-10"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
          >
            <p className="text-xs text-neutral-300 text-center px-2">{files.length ? `${files.length} ready` : 'Drop or click'}</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </motion.div>

          {/* orbiting shares */}
          {!loading && shares.map((s, i) => {
            const angle = (i / Math.max(shares.length, 1)) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            return (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, x, y }}
                transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.03 }}
                whileHover={{ scale: 1.12, zIndex: 20 }}
                onClick={() => navigate('share', s.id)}
                className="absolute left-1/2 top-1/2 -ml-10 -mt-10 w-20 h-20 rounded-2xl glass border border-white/10 overflow-hidden flex items-center justify-center text-[10px] text-neutral-300 text-center p-1 leading-tight"
                style={{ transform: `translate(${x}px, ${y}px)` }}
                title={s.name}
              >
                {s.type?.startsWith('image/') && s.url ? (
                  <img src={s.url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="truncate w-full">{(s.name || 'share').slice(0, 14)}</span>
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="max-w-md mx-auto mt-8 space-y-4">
          <div className="flex gap-3">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Quiet caption for the orbit"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            />
          </div>

          {warns.map((w, i) => (
            <p key={i} className="text-[13px] text-amber-300/80 text-center">{w}</p>
          ))}

          {status === 'uploading' && (
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#0A84FF]"
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-3.5 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {status === 'uploading' ? `Publishing… ${progress}%` : status === 'done' ? 'In orbit' : 'Publish into the orbit'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-1.5 text-center">
                {links.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => navigate('share', l.id)}
                    className="block w-full text-sm text-[#0A84FF] hover:underline truncate"
                  >
                    {l.name}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 mt-1">Discord embeds ready</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
