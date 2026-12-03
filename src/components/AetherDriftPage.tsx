import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AetherDriftPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    const totalMb = arr.reduce((s, f) => s + f.size, 0) / 1024 / 1024;
    setWarn(totalMb > 40 ? `Large batch (${totalMb.toFixed(1)} MB) — may feel slow while uploading. No hard limits.` : null);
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
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'aetherdrift' },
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
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 24 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#5AC8FA] mb-3 uppercase">Aether Drift</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Files that drift into place.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop several local files. They settle with staggered spring animations. Shared caption and living accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.005 }}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-14 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/50 transition-all bg-black/10"
          >
            <p className="text-neutral-200 text-[16px] font-medium">Drop files here</p>
            <p className="text-neutral-500 text-sm mt-2">or click to choose several</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </motion.div>

          <div className="space-y-3 mb-6">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i + f.size}
                  initial={{ opacity: 0, x: -20, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.05 }}
                  className="flex items-center justify-between bg-black/20 rounded-2xl px-4 py-3 border border-white/5"
                >
                  <div className="truncate pr-4">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                  <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs">remove</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex gap-3 mb-6">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-xl border border-white/10 bg-transparent cursor-pointer"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared quiet caption"
              rows={2}
              className="flex-1 bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
            />
          </div>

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
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#5AC8FA] to-[#0A84FF]"
          >
            {status === 'uploading' ? 'Drifting…' : status === 'done' ? 'Settled' : 'Share drift'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 space-y-2"
              >
                {links.map((link, i) => (
                  <button
                    key={link}
                    onClick={() => navigate('share', link.split('/').pop() || '')}
                    className="block w-full text-left text-sm text-[#5AC8FA] underline-offset-4 hover:underline truncate"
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
