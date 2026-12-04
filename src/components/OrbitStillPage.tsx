import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function OrbitStillPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#30D158');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = useCallback((f: File) => {
    setFile(f);
    const mb = f.size / 1024 / 1024;
    setWarn(mb > 40 ? `Large orbit (${mb.toFixed(1)} MB) — may feel slow. No hard limits.` : null);
    setPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
    setStatus('idle');
    setLink(null);
    setError(null);
  }, []);

  const publish = async () => {
    if (!file || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    try {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'orbitstill' },
      });
      if (res.ok && res.id) {
        setLink(shareUrls(res.id).app);
        setStatus('done');
      } else {
        setError(res.error || 'upload failed');
        setStatus('error');
      }
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('error');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 23 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] mb-3 uppercase" style={{ color: accent }}>Orbit Still</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">One quiet file in orbit.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop one local file. It settles into a living orbit with soft spring motion. Optional caption. Soft size warnings only. Polished Discord embeds on the link. Apple-style springs, frosted glass.
          </p>

          <div className="flex items-center gap-3 mb-6">
            <label className="text-xs text-neutral-500">Orbit accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 cursor-pointer bg-transparent"
            />
            <span className="text-sm text-neutral-300">{accent}</span>
          </div>

          <motion.div
            whileHover={{ scale: 1.005 }}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-14 text-center mb-7 cursor-pointer hover:border-white/30 transition-all bg-black/10 relative overflow-hidden"
          >
            {preview || file ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="inline-block"
              >
                {preview ? (
                  <img src={preview} alt="" className="mx-auto max-h-32 rounded-2xl object-cover shadow-2xl" />
                ) : (
                  <div className="w-28 h-28 rounded-full bg-white/5 flex items-center justify-center text-sm text-neutral-300 mx-auto">{file?.name.slice(0, 10)}</div>
                )}
              </motion.div>
            ) : (
              <>
                <p className="text-neutral-200 text-[16px] font-medium">Drop here</p>
                <p className="text-neutral-500 text-sm mt-2">or click to choose</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
          </motion.div>

          {file && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-neutral-500 text-center mb-5">
              {(file.size / 1024 / 1024).toFixed(1)} MB
            </motion.p>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional orbit caption"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-white/40 transition resize-none"
          />

          {warn && (
            <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[13px] text-amber-300/90 mb-5 text-center">
              {warn}
            </motion.p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={!file || status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl"
            style={{ background: `linear-gradient(to bottom, ${accent}, #32D74B)` }}
          >
            {status === 'uploading' ? 'Settling…' : status === 'done' ? 'Orbit sealed' : 'Share orbit'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 text-center"
              >
                <button
                  onClick={() => navigate('share', link.split('/').pop() || '')}
                  className="text-sm underline-offset-4 hover:underline"
                  style={{ color: accent }}
                >
                  {link}
                </button>
                <p className="text-xs text-neutral-500 mt-2">Discord embeds ready</p>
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
