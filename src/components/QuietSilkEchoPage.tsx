import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietSilkEchoPage() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#FF6B9D');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const f = Array.from(list)[0];
    if (f) {
      setFile(f);
      setStatus('idle');
      setLink('');
      setError('');
      if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''));
    }
  }, [title]);

  const publish = async () => {
    if (!file || status === 'uploading') return;
    setStatus('uploading');
    setError('');
    try {
      const res = await publishLocalFile(file, {
        caption: note.trim() || title.trim() || file.name,
        cardTitle: title.trim() || file.name,
        color: accent,
        meta: { desk: 'quietsilkecho', title: title.trim() || null },
      });
      if (res.ok && res.embed) {
        setStatus('done');
        setLink(res.embed);
      } else {
        setStatus('error');
        setError(res.error || 'upload failed');
      }
    } catch (e: any) {
      setStatus('error');
      setError(e.message || 'upload failed');
    }
  };

  const large = file && file.size > 40 * 1024 * 1024;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <motion.div
            className="absolute inset-0 pointer-events-none rounded-[36px] opacity-30"
            animate={{ x: ['-10%', '10%', '-10%'], rotate: [0, 2, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `linear-gradient(45deg, ${accent}22, transparent 40%, ${accent}11)` }}
          />

          <p className="text-[#FF6B9D] text-[13px] font-medium tracking-wide mb-2 relative">Quiet Silk Echo</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">a soft silk flow.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop one local file. It settles under a quiet silk echo. Optional title, note, and accent. Soft size warnings only — never hard limits. Every share link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF6B9D]/50'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF6B9D]/50')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF6B9D]/50');
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="relative border-2 border-dashed border-white/12 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <motion.div
              animate={file ? { y: [0, -4, 0] } : {}}
              transition={{ duration: 2.5, repeat: file ? Infinity : 0, ease: 'easeInOut' }}
            >
              <p className="text-neutral-300 text-[15px]">{file ? file.name : 'Drop a file here'}</p>
              <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            </motion.div>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {file && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 mb-6 relative"
            >
              <p className="text-xs text-neutral-500">
                {(file.size / 1024 / 1024).toFixed(1)} MB
                {large && <span className="text-amber-300/80 ml-2">· large file — may feel slow. No hard limit.</span>}
              </p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional title"
                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
              />
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Quiet note"
                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
              />
              <div className="flex items-center gap-3">
                <span className="text-sm text-neutral-400">Accent</span>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-10 h-10 rounded-full border-0 cursor-pointer"
                />
              </div>
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!file || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {status === 'uploading' ? 'Echoing…' : status === 'done' ? 'Echoed' : file ? 'Echo the file' : 'Drop a file first'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 text-center"
              >
                <a href={link} target="_blank" rel="noreferrer" className="text-[#FF6B9D] break-all text-sm">{link}</a>
                <p className="text-xs text-neutral-500 mt-1">Polished Discord embed ready</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-3 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
