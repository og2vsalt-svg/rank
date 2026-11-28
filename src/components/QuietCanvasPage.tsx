import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietCanvasPage() {
  const { navigate } = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState('#0A84FF');
  const [size, setSize] = useState(4);
  const [title, setTitle] = useState('Quiet Canvas');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ id: string; url: string; warn?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getCtx = () => canvasRef.current?.getContext('2d');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = 800;
    canvas.height = 500;
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    setDrawing(true);
    const ctx = getCtx();
    if (!ctx || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(
      ((clientX - rect.left) / rect.width) * canvasRef.current.width,
      ((clientY - rect.top) / rect.height) * canvasRef.current.height
    );
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing) return;
    const ctx = getCtx();
    if (!ctx || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineTo(
      ((clientX - rect.left) / rect.width) * canvasRef.current.width,
      ((clientY - rect.top) / rect.height) * canvasRef.current.height
    );
    ctx.stroke();
  };

  const end = () => setDrawing(false);

  const clear = () => {
    const ctx = getCtx();
    if (!ctx || !canvasRef.current) return;
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const publish = useCallback(async () => {
    if (!canvasRef.current) return;
    setUploading(true);
    setError(null);
    setResult(null);
    setProgress(20);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current!.toBlob(resolve, 'image/png')
      );
      if (!blob) throw new Error('could not capture canvas');
      setProgress(50);
      const file = new File([blob], `${title || 'sketch'}.png`, { type: 'image/png' });
      const pub = await publishLocalFile(file, {
        caption: caption || 'a quiet sketch',
        cardTitle: title || 'Quiet Canvas',
        color: accent,
        meta: { kind: 'quiet-canvas' },
      });
      setProgress(90);
      if (pub.ok && pub.id) {
        const urls = shareUrls(pub.id);
        setResult({ id: pub.id, url: urls.embed, warn: pub.warn || undefined });
      } else {
        setError(pub.error || 'could not publish');
      }
    } catch (e: any) {
      setError(e?.message || 'something went quiet');
    }
    setProgress(100);
    setUploading(false);
  }, [title, caption, accent]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">quiet canvas</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">draw. then share.</h1>
          <p className="text-neutral-400 text-base max-w-xl mx-auto leading-relaxed">
            A living sketch surface. Stroke with Apple-smooth lines. Shape the Discord embed, then publish the canvas as a permanent image share. Soft size warnings only — no hard limits, no boosting.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18 }}
            className="lg:col-span-2"
          >
            <div className="glass rounded-3xl p-4 overflow-hidden">
              <canvas
                ref={canvasRef}
                className="w-full rounded-2xl cursor-crosshair bg-[#0b0b0d] touch-none"
                onMouseDown={start}
                onMouseMove={draw}
                onMouseUp={end}
                onMouseLeave={end}
                onTouchStart={start}
                onTouchMove={draw}
                onTouchEnd={end}
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <label className="flex items-center gap-2 text-xs text-neutral-500">
                color
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded-lg cursor-pointer border border-white/10" />
              </label>
              <label className="flex items-center gap-2 text-xs text-neutral-500">
                size {size}
                <input type="range" min={1} max={32} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-24" />
              </label>
              <button onClick={clear} className="text-xs px-4 py-2 rounded-full border border-white/15 hover:border-white/30 transition">
                clear
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18, delay: 0.06 }}
            className="space-y-5"
          >
            <div className="glass rounded-3xl p-5 space-y-4">
              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/40"
                  placeholder="Quiet Canvas"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">caption</label>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/40 resize-none"
                  placeholder="a quiet sketch"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs text-neutral-500">accent</label>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-lg cursor-pointer border border-white/10" />
              </div>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={publish}
                disabled={uploading}
                className="w-full py-3.5 rounded-full text-white text-sm font-medium disabled:opacity-40"
                style={{ background: accent }}
              >
                {uploading ? `publishing… ${progress}%` : 'publish sketch'}
              </motion.button>
            </div>

            <div className="w-full rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Untitled'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed">{caption || 'your sketch preview'}</div>
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready</div>
              </div>
            </div>
          </motion.div>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-red-400 mt-8">
            {error}
          </motion.p>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="mt-10 glass rounded-3xl p-6 text-center max-w-md mx-auto"
            >
              <p className="text-sm text-neutral-400 mb-4">published. the link carries a polished Discord embed.</p>
              {result.warn && <p className="text-xs text-amber-400 mb-3">{result.warn}</p>}
              <button
                onClick={() => navigator.clipboard.writeText(result.url)}
                className="px-5 py-2.5 rounded-full text-white text-sm font-medium"
                style={{ background: accent }}
              >
                copy share link
              </button>
              <button onClick={() => navigate('home')} className="block mx-auto mt-4 text-xs text-neutral-500 hover:text-white">
                ← back home
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
