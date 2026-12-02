import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function PolaroidStillPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (f: File) => {
    if (!f.type.startsWith('image/')) return setError('Please choose an image');
    setFile(f);
    setError('');
    setResult(null);
    const url = URL.createObjectURL(f);
    setPreview(url);
    setTimeout(() => drawPolaroid(url, caption), 50);
  };

  const drawPolaroid = useCallback((src: string, cap: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 480;
      ctx.fillStyle = '#f8f8f8';
      ctx.fillRect(0, 0, 400, 480);
      ctx.fillStyle = '#fff';
      ctx.fillRect(20, 20, 360, 360);
      const scale = Math.min(360 / img.width, 360 / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      const x = 20 + (360 - w) / 2;
      const y = 20 + (360 - h) / 2;
      ctx.drawImage(img, x, y, w, h);
      ctx.fillStyle = '#1d1d1f';
      ctx.font = '16px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cap.slice(0, 42) || ' ', 200, 440);
    };
    img.src = src;
  }, []);

  const publish = async () => {
    if (!canvasRef.current) return;
    setBusy(true);
    setError('');
    canvasRef.current.toBlob(async (blob) => {
      if (!blob) {
        setBusy(false);
        setError('Could not render');
        return;
      }
      const out = new File([blob], `polaroid-${Date.now()}.png`, { type: 'image/png' });
      const res = await publishLocalFile(out, { caption: caption.trim() || undefined, color: '#f8f8f8' });
      setBusy(false);
      if (!res.ok || !res.id || !res.embed) {
        setError(res.error || 'could not publish');
        return;
      }
      setResult({ id: res.id, embed: res.embed, warn: res.warn });
    }, 'image/png');
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-xl mx-auto mesh">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">polaroid still</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Frame a moment.</h1>
          <p className="text-neutral-400 mt-2 text-sm">Turn any image into a quiet polaroid. Soft size notes only. Discord embeds ready.</p>
        </div>

        <div
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2rem] p-8 text-center border-2 border-dashed border-white/15 cursor-pointer"
        >
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          {preview ? (
            <canvas ref={canvasRef} className="mx-auto rounded-2xl max-w-full shadow-2xl" />
          ) : (
            <p className="text-neutral-300 text-sm py-16">Drop or choose an image</p>
          )}
        </div>

        <input
          value={caption}
          onChange={(e) => {
            setCaption(e.target.value);
            if (preview) drawPolaroid(preview, e.target.value);
          }}
          placeholder="Caption on the polaroid"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!file || busy}
          onClick={publish}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Publishing…' : 'Publish polaroid'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-5 space-y-3"
            >
              <p className="text-xs text-neutral-500">Share link (Discord embeds ready)</p>
              <p className="text-sm text-white break-all font-medium">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2 pt-1">
                <button onClick={() => navigator.clipboard.writeText(result.embed)} className="flex-1 py-2.5 glass rounded-full text-xs">Copy</button>
                <button onClick={() => navigate('share', result.id)} className="flex-1 py-2.5 bg-white/10 rounded-full text-xs">Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
