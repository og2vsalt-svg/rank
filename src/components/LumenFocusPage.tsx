import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenFocusPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ link: string; warn?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onSelect = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  }, []);

  const publish = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'lumenfocus' },
      });
      if (res.ok && res.id) {
        setResult({ link: shareUrls(res.id).app, warn: res.warn || undefined });
      } else {
        setError(res.error || 'could not publish');
      }
    } catch (e: any) {
      setError(e?.message || 'error');
    }
    setBusy(false);
  };

  const large = file && file.size > 40 * 1024 * 1024;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 text-center relative overflow-hidden"
        >
          <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#0A84FF]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Focus</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">One quiet drop.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            A refined single-file focus. Large live preview, strong Apple spring, living accent, optional caption. Soft size warnings only — never hard limits. Polished Discord embeds on the published link. Human-crafted.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40');
              if (e.dataTransfer.files[0]) onSelect(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 mb-6 cursor-pointer hover:border-[#0A84FF]/30 transition bg-black/20"
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onSelect(e.target.files[0])}
            />
            {preview ? (
              <motion.img
                src={preview}
                alt=""
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                className="mx-auto max-h-64 rounded-2xl object-contain"
              />
            ) : file ? (
              <div className="text-neutral-300">{file.name}</div>
            ) : (
              <>
                <p className="text-neutral-300 text-[15px]">Drop one file</p>
                <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
              </>
            )}
          </div>

          {file && (
            <p className="text-xs text-neutral-500 mb-4">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional caption for the Discord card"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />

          <div className="flex items-center justify-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {large && <p className="text-[13px] text-amber-300/80 mb-5">Large drop. The browser may feel slow while it sends. No hard limit.</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !file}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Focusing…' : file ? 'Publish focus' : 'Drop a file first'}
          </motion.button>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 glass rounded-2xl p-5 text-left"
              >
                <p className="text-sm text-white mb-2">Published. Discord embed ready.</p>
                {result.warn && <p className="text-xs text-amber-300 mb-2">{result.warn}</p>}
                <button
                  onClick={() => navigate('share', result.link.split('/').pop() || '')}
                  className="text-xs text-[#0A84FF] break-all text-left"
                >
                  {result.link}
                </button>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
