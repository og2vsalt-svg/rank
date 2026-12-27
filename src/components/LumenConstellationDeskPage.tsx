import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function LumenConstellationDeskPage() {
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ url: string; name: string; warn?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = (list: FileList | null) => {
    if (!list) return;
    const big = [...list].some(f => f.size > 40 * 1024 * 1024);
    if (big) setError('large drop — browser may feel slow while encoding and sending. no hard limit.');
    else setError(null);
    setFiles(f => [...f, ...Array.from(list)]);
  };

  const publish = useCallback(async () => {
    if (!files.length) {
      setError('drop at least one local file');
      return;
    }
    setUploading(true);
    setError(null);
    const out: { url: string; name: string; warn?: string }[] = [];
    for (const file of files) {
      const pub = await publishLocalFile(file, {
        caption: caption || title || 'from lumen constellation desk',
        cardTitle: title || file.name,
        color: accent,
      });
      if (pub.ok && pub.id) {
        out.push({ url: shareUrls(pub.id).embed, name: file.name, warn: pub.warn || undefined });
      } else {
        out.push({ url: '', name: file.name, warn: pub.error || 'failed' });
      }
    }
    setResults(out);
    setUploading(false);
  }, [files, title, caption, accent]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[#64D2FF] text-sm font-medium tracking-wide mb-2">lumen desk</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">constellation desk</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto leading-relaxed">
            Drop local files into a living desk. They arrange as a soft constellation with staggered Apple springs. Publish each as its own Discord-ready link under a shared title and accent. Soft size warnings only.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 90, damping: 18 }}
          className="glass rounded-[28px] p-8 space-y-6"
        >
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared desk title"
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-3.5 text-lg focus:outline-none focus:border-[#64D2FF]/40 transition"
          />
          <textarea
            value={caption}
            onChange={e => setCaption(e.target.value)}
            placeholder="quiet shared caption"
            rows={2}
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-3 text-base focus:outline-none focus:border-[#64D2FF]/40 transition resize-none"
          />

          <div className="flex items-center gap-4 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-sm text-neutral-400">accent</span>
              <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-9 h-9 rounded-full border border-white/10 cursor-pointer" />
            </label>
            <button onClick={() => inputRef.current?.click()} className="text-sm text-neutral-300 hover:text-white transition px-4 py-2 rounded-full glass">
              add files ({files.length})
            </button>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={e => onDrop(e.target.files)} />
            {files.length > 0 && <button onClick={() => setFiles([])} className="text-xs text-neutral-500 hover:text-white">clear</button>}
          </div>

          <div className="relative h-72 rounded-3xl bg-white/[0.02] border border-white/5 overflow-hidden">
            <AnimatePresence>
              {files.map((f, i) => {
                const angle = (i / Math.max(files.length, 1)) * Math.PI * 2;
                const r = 100 + (i % 4) * 22;
                const x = 50 + Math.cos(angle) * (r / 3.4);
                const y = 50 + Math.sin(angle) * (r / 3.4);
                return (
                  <motion.div
                    key={f.name + i + f.size}
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: 1, scale: 1, left: `${x}%`, top: `${y}%` }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ type: 'spring', stiffness: 70, damping: 15, delay: i * 0.045 }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full bg-white/10 text-xs backdrop-blur-md border border-white/10 max-w-[140px] truncate"
                    style={{ borderColor: accent + '40' }}
                  >
                    {f.name.slice(0, 18)}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {files.length === 0 && <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">drop files — they settle into orbit</div>}
          </div>

          {error && <p className="text-xs text-amber-300/90">{error}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={publish}
            disabled={uploading || !files.length}
            className="w-full py-3.5 rounded-full bg-[#64D2FF] text-[#050506] text-sm font-medium hover:bg-[#7AD8FF] transition disabled:opacity-50"
          >
            {uploading ? 'settling into orbit…' : 'publish desk'}
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-[28px] p-8 mt-8 space-y-3"
            >
              <p className="text-sm text-neutral-400 text-center mb-4">discord-ready links</p>
              {results.map((r, i) => (
                <div key={i} className="flex items-center justify-between text-sm gap-4">
                  <span className="truncate flex-1">{r.name}</span>
                  {r.url ? (
                    <button onClick={() => navigator.clipboard.writeText(r.url)} className="text-[#64D2FF] hover:underline whitespace-nowrap">copy link</button>
                  ) : (
                    <span className="text-amber-400 text-xs">{r.warn}</span>
                  )}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-12 text-center text-xs text-neutral-600">all prior features preserved. this is a new refined desk.</p>
      </div>
    </div>
  );
}
