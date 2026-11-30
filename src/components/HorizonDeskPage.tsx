import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Result = {
  name: string;
  id: string;
  url: string;
  warn?: string;
  size: number;
};

export default function HorizonDeskPage() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const inputRef = useRef<HTMLInputElement>(null);

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  const handleFiles = useCallback(async (list: FileList | File[]) => {
    const files = Array.from(list);
    if (!files.length) return;
    setUploading(true);
    setError('');
    setProgress(0);
    const newResults: Result[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const pub = await publishLocalFile(file, {
          caption: caption || 'Shared from Horizon Desk',
          cardTitle: file.name,
          color: accent,
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            url: urls.embed,
            warn: pub.warn || undefined,
            size: file.size,
          });
        } else {
          setError(pub.error || 'upload failed');
        }
      } catch (e: any) {
        setError(e?.message || 'upload error');
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setResults((prev) => [...newResults, ...prev]);
    setUploading(false);
  }, [caption, accent]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 py-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">horizon desk</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.05]">
            files rise<br />on the horizon.
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Drop local files. They lift like quiet suns along a shared horizon line, each with its own accent. Lands in storage and the public_shares table. Every link carries a polished Discord embed. Soft size warnings only — no hard limits, no boosting. Prior desks remain fully intact.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-center items-center">
          <input
            type="text"
            placeholder="shared horizon note (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50 backdrop-blur-md w-full sm:w-80"
          />
          <input
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="w-12 h-12 rounded-xl border border-white/10 cursor-pointer bg-transparent"
          />
        </div>

        <motion.div
          onDrop={onDrop}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onClick={() => inputRef.current?.click()}
          animate={{ scale: dragging ? 1.02 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="relative border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer bg-white/[0.03] backdrop-blur-xl hover:bg-white/[0.05] transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <div className="text-6xl mb-4 opacity-60">☀</div>
          <p className="text-lg font-medium mb-2">drop files to raise them</p>
          <p className="text-sm text-neutral-500">or click to browse · soft warnings for large drops</p>
          {uploading && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="absolute bottom-0 left-0 h-1 rounded-b-3xl"
              style={{ background: accent }}
            />
          )}
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center mt-4">
            {error}
          </motion.p>
        )}

        <div className="mt-16 relative h-64">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <AnimatePresence>
            {results.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ y: 80, opacity: 0, scale: 0.8 }}
                animate={{ y: -20 - (i % 5) * 12, opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14, delay: i * 0.05 }}
                className="absolute left-1/2 -translate-x-1/2 bottom-0"
                style={{ left: `${20 + (i % 8) * 9}%` }}
              >
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div
                    className="w-16 h-16 rounded-full shadow-lg flex items-center justify-center text-xs font-medium text-white/90 backdrop-blur-md border border-white/10"
                    style={{ background: `radial-gradient(circle at 30% 30%, ${accent}cc, ${accent}66)` }}
                  >
                    {r.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="mt-2 text-center opacity-0 group-hover:opacity-100 transition-opacity text-xs max-w-[8rem] truncate">
                    {r.name}
                    <br />
                    <span className="text-neutral-500">{prettySize(r.size)}</span>
                    {r.warn && <span className="text-amber-400/80 block">⚠ may feel slow</span>}
                  </div>
                </a>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 text-center text-sm text-neutral-500"
          >
            {results.length} file{results.length > 1 ? 's' : ''} on the horizon · links are Discord-ready
          </motion.div>
        )}
      </div>
    </div>
  );
}
