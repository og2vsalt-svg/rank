import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const prismColors = ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55'];

export default function QuietPrismCascadePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    const totalMb = arr.reduce((s, f) => s + f.size, 0) / 1024 / 1024;
    setWarn(totalMb > 40 ? `Large cascade (${totalMb.toFixed(1)} MB) — may feel slow while uploading. No hard limits.` : null);
    setStatus('idle');
    setLinks([]);
    setError(null);
  }, []);

  const publish = async () => {
    if (files.length === 0 || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    const newLinks: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const color = prismColors[i % prismColors.length];
        const res = await publishLocalFile(file, {
          caption: caption.trim() || file.name,
          color,
          cardTitle: file.name,
          meta: { desk: 'quietprismcascade', prismIndex: i },
        });
        if (res.ok && res.id) {
          newLinks.push(shareUrls(res.id).app);
        } else {
          throw new Error(res.error || 'upload failed for ' + file.name);
        }
      }
      setLinks(newLinks);
      setStatus('done');
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('error');
    }
  };

  const remove = (idx: number) => setFiles(f => f.filter((_, i) => i !== idx));

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#AF52DE] mb-3 uppercase">Quiet Prism Cascade</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Files that cascade in prism light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop several local files. They cascade with staggered spring falls and living prism accents. Shared quiet caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.004 }}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-14 text-center mb-7 cursor-pointer hover:border-[#AF52DE]/50 transition-all bg-black/10"
          >
            <p className="text-neutral-200 text-[16px] font-medium">Drop files to cascade</p>
            <p className="text-neutral-500 text-sm mt-2">or click to choose several</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </motion.div>

          <div className="space-y-3 mb-6 relative">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i + f.size}
                  initial={{ opacity: 0, y: -40, rotateX: 12, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ type: 'spring', stiffness: 90, damping: 16, delay: i * 0.07 }}
                  className="flex items-center justify-between bg-black/20 rounded-2xl px-4 py-3 border border-white/5"
                  style={{ borderLeft: `4px solid ${prismColors[i % prismColors.length]}` }}
                >
                  <div className="truncate pr-4">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB · prism {i + 1}</p>
                  </div>
                  <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs">remove</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared quiet caption for the cascade"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#AF52DE]/40 transition resize-none mb-6"
          />

          {warn && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[13px] text-amber-300/90 mb-5 text-center"
            >
              {warn}
            </motion.p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={files.length === 0 || status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#AF52DE] to-[#5856D6]"
          >
            {status === 'uploading' ? 'Cascading…' : status === 'done' ? 'Settled' : 'Share cascade'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 space-y-2"
              >
                {links.map((link) => (
                  <button
                    key={link}
                    onClick={() => navigate('share', link.split('/').pop() || '')}
                    className="block w-full text-left text-sm text-[#AF52DE] underline-offset-4 hover:underline truncate"
                  >
                    {link}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 mt-2 text-center">Discord embeds ready on every link</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
