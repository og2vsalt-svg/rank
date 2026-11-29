import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function DawnMosaicPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<{ file: File; thumb: string; id: string }[]>([]);
  const [weaving, setWeaving] = useState(false);
  const [composite, setComposite] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; url: string; warn?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('Dawn Mosaic');
  const [caption, setCaption] = useState('Woven from quiet light.');
  const [accent, setAccent] = useState('#FF9500');
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = useCallback(async (incoming: FileList | File[]) => {
    const list = Array.from(incoming).filter(f => f.type.startsWith('image/'));
    if (!list.length) {
      setError('drop images to weave a mosaic');
      return;
    }
    setError(null);
    await addFiles(list, 'dawnmosaic');
    const newOnes = list.map(file => ({
      file,
      thumb: URL.createObjectURL(file),
      id: Math.random().toString(36).slice(2, 10),
    }));
    setFiles(prev => [...prev, ...newOnes].slice(0, 16));
  }, [addFiles]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const weave = useCallback(() => {
    if (!files.length || !canvasRef.current) return;
    setWeaving(true);
    setComposite(null);
    setResult(null);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = Math.ceil(Math.sqrt(files.length));
    const rows = Math.ceil(files.length / cols);
    const size = 280;
    canvas.width = cols * size;
    canvas.height = rows * size;

    let loaded = 0;
    files.forEach((item, i) => {
      const img = new Image();
      img.onload = () => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * size;
        const y = row * size;
        const scale = Math.max(size / img.width, size / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = x + (size - dw) / 2;
        const dy = y + (size - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.fillStyle = 'rgba(5,5,6,0.12)';
        ctx.fillRect(x, y, size, size);
        loaded++;
        if (loaded === files.length) {
          setComposite(canvas.toDataURL('image/png', 0.92));
          setWeaving(false);
        }
      };
      img.src = item.thumb;
    });
  }, [files]);

  const publish = useCallback(async () => {
    if (!composite) return;
    setPublishing(true);
    setError(null);
    try {
      const blob = await (await fetch(composite)).blob();
      const file = new File([blob], `${title || 'mosaic'}.png`, { type: 'image/png' });
      const pub = await publishLocalFile(file, {
        caption,
        cardTitle: title,
        color: accent,
        meta: { mosaic: true, count: files.length },
      });
      if (pub.ok && pub.id) {
        const urls = shareUrls(pub.id);
        setResult({ id: pub.id, url: urls.embed, warn: pub.warn || undefined });
      } else {
        setError(pub.error || 'could not publish the mosaic');
      }
    } catch (e: any) {
      setError(e?.message || 'publish failed');
    }
    setPublishing(false);
  }, [composite, title, caption, accent, files.length]);

  useEffect(() => {
    return () => {
      files.forEach(f => URL.revokeObjectURL(f.thumb));
    };
  }, [files]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-14"
        >
          <p className="text-[#FF9500] text-sm tracking-wide mb-3">dawn mosaic</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-5 leading-[1.02]">weave light.<br />one quiet mosaic.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">Drop images. They settle into a living grid with staggered springs. Weave them into a single composite, shape the Discord embed, and publish a permanent polished link. Soft size warnings only — no hard limits, no boosting. Human-crafted frosted glass.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">embed title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF9500]/50"
              placeholder="Dawn Mosaic"
            />
            <label className="block text-xs text-neutral-500">caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF9500]/50 resize-none"
              placeholder="Woven from quiet light."
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border border-white/10"
              />
              <span className="text-sm text-neutral-400">{accent}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.05 }}
            className="flex items-center justify-center"
          >
            <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Untitled'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-3">{caption || 'No caption'}</div>
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready mosaic</div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          onDrop={onDrop}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          animate={{
            scale: dragging ? 1.015 : 1,
            borderColor: dragging ? accent : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="relative border-2 border-dashed rounded-3xl p-16 text-center bg-white/[0.025] backdrop-blur-2xl cursor-pointer mb-8"
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center" style={{ background: `${accent}22`, color: accent }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          </div>
          <p className="text-2xl font-medium mb-2">Drop images to weave</p>
          <p className="text-sm text-neutral-500">or click to browse. Large sets may feel slow while weaving — nothing is blocked.</p>
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-red-400 mb-6">{error}</motion.p>
        )}

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
                {files.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03, type: 'spring', stiffness: 160, damping: 18 }}
                    className="relative aspect-square rounded-2xl overflow-hidden glass"
                  >
                    <img src={item.thumb} alt="" className="w-full h-full object-cover" />
                  </motion.div>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  onClick={weave}
                  disabled={weaving || publishing}
                  className="px-6 py-3 rounded-full text-sm font-medium text-white transition disabled:opacity-50"
                  style={{ background: accent }}
                >
                  {weaving ? 'weaving…' : 'weave mosaic'}
                </button>
                {composite && (
                  <button
                    onClick={publish}
                    disabled={publishing}
                    className="px-6 py-3 rounded-full text-sm font-medium bg-white/10 hover:bg-white/15 transition disabled:opacity-50"
                  >
                    {publishing ? 'publishing…' : 'publish composite'}
                  </button>
                )}
                <button
                  onClick={() => { setFiles([]); setComposite(null); setResult(null); }}
                  className="px-6 py-3 rounded-full text-sm text-neutral-400 hover:text-white transition"
                >
                  clear
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <canvas ref={canvasRef} className="hidden" />

        {composite && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
            <p className="text-sm text-neutral-400 mb-4">woven mosaic</p>
            <img src={composite} alt="mosaic" className="mx-auto max-w-full rounded-3xl shadow-2xl border border-white/10" />
          </motion.div>
        )}

        {result && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8 text-center space-y-4">
            <p className="text-sm text-neutral-400">permanent Discord-ready link</p>
            <button
              onClick={() => navigator.clipboard.writeText(result.url)}
              className="px-6 py-3 rounded-full text-white text-sm font-medium"
              style={{ background: accent }}
            >
              copy share link
            </button>
            {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
            <button onClick={() => navigate('home')} className="block mx-auto text-sm text-neutral-500 hover:text-white transition mt-4">← back home</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
