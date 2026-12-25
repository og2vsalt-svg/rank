import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AuroraHarborPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [title, setTitle] = useState('Aurora Harbor');
  const [caption, setCaption] = useState('calm multi-file landings under soft northern lights');
  const [color, setColor] = useState('#7DD3FC');
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    const newResults: any[] = [];
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(Math.round(((i + 0.3) / list.length) * 100));
      try {
        const pub = await publishLocalFile(file, {
          caption,
          cardTitle: title || file.name,
          color,
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            url: urls.embed,
            size: file.size,
            warn: pub.warn,
          });
        } else {
          setError(pub.error || 'one file could not settle');
        }
      } catch (e: any) {
        setError(e?.message || 'upload interrupted');
      }
      setProgress(Math.round(((i + 1) / list.length) * 100));
    }
    setResults(newResults);
    setUploading(false);
  }, [title, caption, color]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-[#05070a] text-[#f5f5f7]">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="text-center mb-14"
        >
          <p className="text-[#7DD3FC] text-sm tracking-wide mb-3">aurora harbor</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">
            soft northern<br />landings.
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Shape the embed, then drop local files into the calm harbor. Each settles under soft aurora light with a permanent Discord-ready link. Soft size warnings only — nothing is ever refused.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08, type: 'spring', stiffness: 90, damping: 16 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">embed title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#7DD3FC]/50 transition"
            />
            <label className="block text-xs text-neutral-500">caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#7DD3FC]/50 resize-none transition"
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-12 rounded-2xl cursor-pointer bg-transparent border border-white/10"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, type: 'spring', stiffness: 90, damping: 16 }}
            className="glass rounded-3xl p-6"
          >
            <p className="text-xs text-neutral-500 mb-3">live embed preview</p>
            <div className="border-l-4 rounded-2xl p-4 bg-black/40" style={{ borderColor: color }}>
              <p className="font-medium text-sm" style={{ color }}>{title || 'Aurora Harbor'}</p>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">{caption || 'calm multi-file landings under soft northern lights'}</p>
              <p className="text-[10px] text-neutral-600 mt-3">rankvault · Discord-ready</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          onDrop={onDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          animate={{
            scale: dragging ? 1.018 : 1,
            borderColor: dragging ? color : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          className="relative border-2 border-dashed rounded-3xl p-16 text-center bg-white/[0.02] backdrop-blur-2xl cursor-pointer mb-10"
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          {uploading ? (
            <div className="space-y-5">
              <div
                className="w-16 h-16 mx-auto rounded-full border-2 border-white/20 animate-spin"
                style={{ borderTopColor: color }}
              />
              <p className="text-sm text-neutral-300">settling under aurora… {progress}%</p>
            </div>
          ) : (
            <>
              <p className="text-2xl font-medium mb-2">Drop files into the harbor</p>
              <p className="text-sm text-neutral-500">or click to browse. Large files may feel slow in the browser — nothing is blocked.</p>
            </>
          )}
        </motion.div>

        {error && <p className="text-center text-sm text-red-400 mb-6">{error}</p>}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-2 gap-4"
            >
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 18 }}
                  className="glass rounded-2xl p-5 flex flex-col gap-3"
                >
                  <div>
                    <p className="text-sm font-medium truncate">{r.name}</p>
                    <p className="text-xs text-neutral-500">{prettySize(r.size)}</p>
                    {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.url)}
                    className="self-start px-4 py-2 rounded-full text-xs font-medium text-white"
                    style={{ background: color }}
                  >
                    copy share link
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => navigate('home')}
          className="mt-12 text-sm text-neutral-500 hover:text-white transition"
        >
          ← back home
        </button>
      </div>
    </div>
  );
}
