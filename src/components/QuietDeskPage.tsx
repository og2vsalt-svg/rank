import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietDeskPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = useCallback((f: File) => {
    setFile(f);
    setWarn(f.size > 40 * 1024 * 1024 ? 'Large file — may feel slow while uploading. No hard limits.' : null);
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
        color: '#0A84FF',
        cardTitle: file.name,
        meta: { desk: 'quietdesk' },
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
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Quiet Desk</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Drop once.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            A single quiet drop. Local file to share link with polished Discord embeds. Soft size warnings only. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40');
              if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            {preview ? (
              <img src={preview} alt="" className="mx-auto max-h-32 rounded-2xl object-cover" />
            ) : (
              <>
                <p className="text-neutral-300 text-[15px]">{file ? file.name : 'Drop a file'}</p>
                <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
          </div>

          {file && (
            <p className="text-xs text-neutral-500 text-center mb-4">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional quiet caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 text-center">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!file || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#0A84FF]"
          >
            {status === 'uploading' ? 'Sharing…' : status === 'done' ? 'Shared' : 'Share quietly'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 text-center"
              >
                <button
                  onClick={() => navigate('share', link.split('/').pop() || '')}
                  className="text-sm text-[#0A84FF] underline-offset-2 hover:underline"
                >
                  {link}
                </button>
                <p className="text-xs text-neutral-500 mt-1">Discord embeds ready</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
