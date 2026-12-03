import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

const filters = [
  { name: 'none', css: 'none' },
  { name: 'soft light', css: 'brightness(1.08) contrast(0.96) saturate(1.1)' },
  { name: 'warm glow', css: 'sepia(0.25) brightness(1.05) saturate(1.2)' },
  { name: 'cool mist', css: 'hue-rotate(10deg) brightness(1.04) saturate(0.9)' },
  { name: 'deep quiet', css: 'contrast(1.15) brightness(0.92) saturate(0.85)' },
  { name: 'lumen bloom', css: 'brightness(1.12) contrast(1.05) saturate(1.3) blur(0.3px)' },
];

export default function LumenFilterPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [filter, setFilter] = useState(filters[0].css);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    listPublicShares(4).then(setRecent).catch(() => {});
  }, []);

  const loadFile = (f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('please drop an image');
      return;
    }
    setError('');
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) loadFile(f);
  }, []);

  const publishFiltered = async () => {
    if (!file || !preview) return;
    setBusy(true);
    setError('');
    setResult(null);

    try {
      const img = new Image();
      img.src = preview;
      await new Promise((res) => { img.onload = res; });

      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas unavailable');

      ctx.filter = filter;
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.92));
      if (!blob) throw new Error('could not export');

      const filteredFile = new File([blob], file.name.replace(/\.\w+$/, '') + '-lumen.jpg', { type: 'image/jpeg' });

      const res = await publishLocalFile(filteredFile, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: filteredFile.name,
      });

      if (res.ok && res.id && res.embed) {
        setResult({ id: res.id, embed: res.embed, warn: res.warn });
        listPublicShares(4).then(setRecent).catch(() => {});
      } else {
        setError(res.error || 'could not publish');
      }
    } catch (e: any) {
      setError(e.message || 'something went quiet');
    }
    setBusy(false);
  };

  const hasLarge = file && file.size > 25 * 1024 * 1024;

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen filter</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Shape light before sharing.</h1>
          <p className="text-neutral-400 mt-2 text-sm">Drop an image, live-filter it with quiet springs, then publish the result. Soft size notes only. Discord embeds on the link.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2rem] p-10 text-center border-2 border-dashed cursor-pointer transition-all duration-200 ${dragging ? 'border-[#0A84FF] bg-white/8' : 'border-white/12 hover:border-white/25'}`}
        >
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])} />
          {preview ? (
            <motion.img
              key={preview}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              src={preview}
              style={{ filter }}
              className="max-h-72 mx-auto rounded-2xl shadow-lg"
              alt="preview"
            />
          ) : (
            <p className="text-neutral-300">Drop an image or click to choose</p>
          )}
        </div>

        {hasLarge && (
          <p className="text-amber-400/80 text-xs text-center">large image — export and upload may take a moment. no hard limit.</p>
        )}

        {preview && (
          <div className="space-y-3">
            <p className="text-xs text-neutral-500 text-center">choose a quiet filter</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {filters.map((f) => (
                <motion.button
                  key={f.name}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setFilter(f.css)}
                  className={`px-3 py-1.5 rounded-full text-xs glass ${filter === f.css ? 'ring-1 ring-[#0A84FF]' : ''}`}
                >
                  {f.name}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption for the Discord card"
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-7 h-7 rounded-full border-0 cursor-pointer" />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          disabled={!file || busy}
          onClick={publishFiltered}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Shaping and publishing…' : 'Publish filtered share'}
        </motion.button>

        <canvas ref={canvasRef} className="hidden" />

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {result && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-5 space-y-3">
              <p className="text-xs text-neutral-500">Discord-ready link</p>
              <p className="text-sm text-white break-all">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard.writeText(result.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                <button onClick={() => navigate('share', result.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-6">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-3">Recent shares</p>
            <div className="grid grid-cols-2 gap-2">
              {recent.map((s) => (
                <motion.button key={s.id} whileHover={{ y: -2 }} onClick={() => navigate('share', s.id)} className="glass rounded-2xl p-3 text-left">
                  <p className="text-xs text-white truncate">{s.name}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
