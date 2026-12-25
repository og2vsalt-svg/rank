import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HorizonSilkNexusPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [title, setTitle] = useState('Horizon Silk Nexus');
  const [caption, setCaption] = useState('calm horizon silk for local files');
  const [color, setColor] = useState('#64D2FF');
  const [files, setFiles] = useState<{ file: File; note: string; id: string }[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: File[]) => {
    setFiles((prev) => [
      ...prev,
      ...list.map((file) => ({
        file,
        note: '',
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      })),
    ]);
  }, []);

  const handleFiles = useCallback(async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    const newResults: any[] = [];
    for (let i = 0; i < files.length; i++) {
      const { file, note } = files[i];
      setProgress(Math.round(((i + 0.3) / files.length) * 100));
      try {
        const pub = await publishLocalFile(file, {
          caption: note || caption,
          cardTitle: title || file.name,
          color,
          meta: { perFileNote: note, horizonSilk: true },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            url: urls.embed,
            size: file.size,
            warn: pub.warn,
            note,
          });
        } else {
          setError(pub.error || 'one file could not settle');
        }
      } catch (e: any) {
        setError(e?.message || 'upload interrupted');
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setResults(newResults);
    setUploading(false);
  }, [files, title, caption, color]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) addFiles(Array.from(e.dataTransfer.files));
  }, [addFiles]);

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return next;
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7]">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#64D2FF] text-sm tracking-wide mb-3">horizon silk nexus</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">
            horizon silk<br />nexus.
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Gather local files on a calm horizon. Add per-file notes, reorder freely, then settle into permanent Discord-ready links with staggered Apple springs. Soft size warnings only — nothing is ever refused.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 100 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">shared title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#64D2FF]/50 transition"
            />
            <label className="block text-xs text-neutral-500">shared caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#64D2FF]/50 resize-none transition"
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
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 100 }}
            className="glass rounded-3xl p-6"
          >
            <p className="text-xs text-neutral-500 mb-3">live embed preview</p>
            <div className="border-l-4 rounded-2xl p-4 bg-black/40" style={{ borderColor: color }}>
              <p className="font-medium text-sm" style={{ color }}>{title || 'Horizon Silk Nexus'}</p>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">{caption || 'calm horizon silk for local files'}</p>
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
            scale: dragging ? 1.015 : 1,
            borderColor: dragging ? color : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="relative border-2 border-dashed rounded-3xl p-12 text-center bg-white/[0.025] backdrop-blur-2xl cursor-pointer mb-6"
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(Array.from(e.target.files))}
          />
          <p className="text-2xl font-medium mb-2">Drop files onto the horizon</p>
          <p className="text-sm text-neutral-500">or click to browse. Large files may feel slow in the browser — nothing is blocked.</p>
        </motion.div>

        {files.length > 0 && !uploading && (
          <div className="space-y-3 mb-8">
            {files.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                className="glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">{prettySize(item.file.size)}</p>
                  <input
                    value={item.note}
                    onChange={(e) =>
                      setFiles((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, note: e.target.value } : f))
                      )
                    }
                    placeholder="per-file note (optional)"
                    className="mt-2 w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#64D2FF]/40"
                  />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => move(i, -1)} className="px-2 py-1 text-xs rounded-lg bg-white/5 hover:bg-white/10">↑</button>
                  <button onClick={() => move(i, 1)} className="px-2 py-1 text-xs rounded-lg bg-white/5 hover:bg-white/10">↓</button>
                  <button
                    onClick={() => setFiles((prev) => prev.filter((f) => f.id !== item.id))}
                    className="px-2 py-1 text-xs rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            ))}
            <button
              onClick={handleFiles}
              disabled={uploading}
              className="w-full py-3 rounded-2xl font-medium text-black mt-2"
              style={{ background: color }}
            >
              settle into silk
            </button>
          </div>
        )}

        {uploading && (
          <div className="text-center space-y-4 mb-8">
            <div
              className="w-16 h-16 mx-auto rounded-full border-2 border-white/20 animate-spin"
              style={{ borderTopColor: color }}
            />
            <p className="text-sm text-neutral-300">settling… {progress}%</p>
          </div>
        )}

        {error && <p className="text-center text-sm text-red-400 mb-6">{error}</p>}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-2 gap-4"
            >
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 14 }}
                  className="glass rounded-2xl p-5 flex flex-col gap-3"
                >
                  <div>
                    <p className="text-sm font-medium truncate">{r.name}</p>
                    <p className="text-xs text-neutral-500">{prettySize(r.size)}</p>
                    {r.note && <p className="text-xs text-neutral-400 mt-1 italic">{r.note}</p>}
                    {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.url)}
                    className="self-start px-4 py-2 rounded-full text-xs font-medium text-black"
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
