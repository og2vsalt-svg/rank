import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function StillHavenPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(arr);
    const totalMb = arr.reduce((s, f) => s + f.size, 0) / 1024 / 1024;
    setWarn(totalMb > 60 ? `Large batch (${totalMb.toFixed(1)} MB) — may feel slow while uploading. No hard limits.` : null);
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
          caption: note.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'stillhaven' },
        });
        if (res.ok && res.id) {
          newLinks.push(shareUrls(res.id).app);
        } else {
          throw new Error(res.error || 'upload failed');
        }
      }
      setLinks(newLinks);
      setStatus('done');
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('error');
    }
  };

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
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#5AC8FA] mb-3 uppercase">Still Haven</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">A still harbor for many files.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop several local files into one still haven. Shared note and accent. Soft size warnings only. Every resulting link ships with polished Discord embeds. Apple-style springs on frosted glass.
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
            <p className="text-neutral-200 text-[16px] font-medium">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files here'}</p>
            <p className="text-neutral-500 text-sm mt-2">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </motion.div>

          {files.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 space-y-1 text-sm text-neutral-400">
              {files.slice(0, 5).map((f, i) => (
                <div key={i} className="truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</div>
              ))}
              {files.length > 5 && <div className="text-neutral-500">+{files.length - 5} more</div>}
            </motion.div>
          )}

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Shared haven note (optional)"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <span className="text-sm text-neutral-400">Accent</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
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
            {status === 'uploading' ? 'Settling into haven…' : status === 'done' ? 'Haven ready' : 'Share haven'}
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
                    key={i}
                    onClick={() => navigate('share', link.split('/').pop() || '')}
                    className="block w-full text-left text-sm text-[#5AC8FA] underline-offset-4 hover:underline truncate"
                  >
                    {link}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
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
