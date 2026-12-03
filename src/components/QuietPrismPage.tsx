import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietPrismPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = useCallback((f: File) => {
    setFile(f);
    const mb = f.size / 1024 / 1024;
    setWarn(mb > 40 ? `Large drop (${mb.toFixed(1)} MB) — may feel slow while uploading. No hard limits.` : null);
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
        meta: { desk: 'quietprism' },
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
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 24 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl relative overflow-hidden"
          style={{ boxShadow: `0 0 60px ${accent}22` }}
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${accent}33, transparent 50%, ${accent}11)`,
            }}
          />
          <p className="text-[13px] font-medium tracking-[0.2em] mb-3 uppercase relative" style={{ color: accent }}>Quiet Prism</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight relative">A quiet prism of light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10 relative">
            Drop one file. Shape a living accent. Soft size warnings only. Polished Discord embeds on the resulting link. Apple-style springs on frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.005 }}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-14 text-center mb-7 cursor-pointer hover:border-white/30 transition-all bg-black/10 relative"
          >
            {preview ? (
              <motion.img
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                src={preview}
                alt=""
                className="mx-auto max-h-36 rounded-2xl object-cover shadow-2xl"
              />
            ) : (
              <>
                <p className="text-neutral-200 text-[16px] font-medium">{file ? file.name : 'Drop here'}</p>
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
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-neutral-500 text-center mb-5 relative"
            >
              {(file.size / 1024 / 1024).toFixed(1)} MB
            </motion.p>
          )}

          <div className="mb-6 relative">
            <label className="text-xs text-neutral-500 block mb-2">Accent prism</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-full h-12 rounded-2xl cursor-pointer bg-transparent border border-white/10"
            />
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional quiet caption"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none transition resize-none relative"
            style={{ borderColor: accent + '40' }}
          />

          {warn && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[13px] text-amber-300/90 mb-5 text-center relative"
            >
              {warn}
            </motion.p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={!file || status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl relative"
            style={{ background: `linear-gradient(to bottom, ${accent}, ${accent}cc)` }}
          >
            {status === 'uploading' ? 'Settling…' : status === 'done' ? 'Prism set' : 'Share prism'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 text-center relative"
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
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm text-red-400 text-center relative">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
