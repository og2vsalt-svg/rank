import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenSketchPage() {
  const { navigate } = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#0A84FF');
  const [brush, setBrush] = useState(4);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const getCtx = () => canvasRef.current?.getContext('2d');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const startDraw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = getCtx();
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  }, []);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = getCtx();
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.strokeStyle = color;
    ctx.lineWidth = brush;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  }, [isDrawing, color, brush]);

  const endDraw = useCallback(() => {
    setIsDrawing(false);
    const ctx = getCtx();
    if (ctx) ctx.beginPath();
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setLink(null);
    setStatus('idle');
  };

  const publishSketch = async () => {
    const canvas = canvasRef.current;
    if (!canvas || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    setWarn(null);
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setError('could not capture sketch');
          setStatus('error');
          return;
        }
        const file = new File([blob], `lumen-sketch-${Date.now()}.png`, { type: 'image/png' });
        const mb = file.size / 1024 / 1024;
        if (mb > 5) setWarn(`Sketch is ${mb.toFixed(1)} MB — upload may feel slow. No hard limits.`);
        const res = await publishLocalFile(file, {
          caption: caption.trim() || 'Lumen Sketch',
          color,
          cardTitle: 'Lumen Sketch',
          meta: { desk: 'lumensketch' },
        });
        if (res.ok && res.id) {
          setLink(shareUrls(res.id).app);
          setStatus('done');
        } else {
          setError(res.error || 'upload failed');
          setStatus('error');
        }
      }, 'image/png', 0.92);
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
          className="glass rounded-[40px] p-8 md:p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#0A84FF] mb-3 uppercase">Lumen Sketch</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Quiet canvas.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Draw a moment. Soft size notes only. Publish as a polished image share with Discord embeds ready. Apple springs on frosted glass.
          </p>

          <div className="flex flex-wrap gap-4 mb-6 items-center">
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <span>Color</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 rounded-full border border-white/20 cursor-pointer bg-transparent"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-neutral-300">
              <span>Brush {brush}px</span>
              <input
                type="range"
                min={1}
                max={24}
                value={brush}
                onChange={(e) => setBrush(Number(e.target.value))}
                className="accent-[#0A84FF]"
              />
            </label>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={clearCanvas}
              className="ml-auto text-sm text-neutral-400 hover:text-white transition"
            >
              Clear
            </motion.button>
          </div>

          <motion.div
            className="relative rounded-[28px] overflow-hidden border border-white/10 bg-black/20 mb-6 shadow-2xl"
            whileHover={{ scale: 1.005 }}
          >
            <canvas
              ref={canvasRef}
              width={640}
              height={360}
              className="w-full h-auto touch-none cursor-crosshair"
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
            />
          </motion.div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional caption for the sketch"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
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
            onClick={publishSketch}
            disabled={status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#0A84FF] to-[#5AC8FA]"
          >
            {status === 'uploading' ? 'Settling sketch…' : status === 'done' ? 'Sketch shared' : 'Share sketch'}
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
                  className="text-sm text-[#0A84FF] underline-offset-4 hover:underline"
                >
                  {link}
                </button>
                <p className="text-xs text-neutral-500 mt-2">Discord embeds ready · soft notes only</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm text-red-400 text-center">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
