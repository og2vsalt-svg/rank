import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenHorizonDeskPage() {
  const { navigate } = useRouter();
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ url: string; warn?: string; count: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 16));
  }, []);

  const publish = useCallback(async () => {
    if (!files.length && !caption.trim()) {
      setError('drop files or write a note');
      return;
    }
    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const published: string[] = [];
      let warn: string | undefined;

      if (files.length) {
        for (const file of files) {
          const pub = await publishLocalFile(file, {
            caption: caption || 'shared from Lumen Horizon Desk',
            cardTitle: file.name,
            color: accent,
            meta: { horizonDesk: true, total: files.length },
          });
          if (pub.ok && pub.id) {
            published.push(pub.id);
            if (pub.warn) warn = pub.warn;
          } else {
            throw new Error(pub.error || 'publish failed');
          }
        }
      } else if (caption.trim()) {
        const text = new File([caption], 'note.md', { type: 'text/markdown' });
        const pub = await publishLocalFile(text, {
          caption,
          cardTitle: 'horizon note',
          color: accent,
          meta: { horizonDesk: true },
        });
        if (pub.ok && pub.id) published.push(pub.id);
        else throw new Error(pub.error || 'publish failed');
      }

      if (published.length) {
        setResult({
          url: shareUrls(published[0]).embed,
          warn,
          count: published.length,
        });
      }
    } catch (e: any) {
      setError(e?.message || 'something went quiet');
    }
    setUploading(false);
  }, [files, caption, accent]);

  const large = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="text-center mb-14"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">lumen horizon desk</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">a quiet horizon for files.</h1>
          <p className="text-neutral-400 text-lg leading-relaxed max-w-xl mx-auto">Drop local files into a layered horizon. Cards settle with staggered Apple springs and gentle depth. Shared caption, living accent. Soft size warnings only. Every link ships with polished Discord embeds.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 100, damping: 22 }}
          className="glass rounded-3xl p-8 space-y-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onDrop(e.dataTransfer.files);
          }}
        >
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="shared note for the horizon..."
            rows={3}
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-base leading-relaxed focus:outline-none focus:border-[#5AC8FA]/50 transition resize-none"
          />

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <span className="text-sm text-neutral-400">accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full border border-white/10 cursor-pointer bg-transparent" />
            </label>
            <button onClick={() => inputRef.current?.click()} className="text-sm text-neutral-400 hover:text-white transition">
              {files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'drop files'}
            </button>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => onDrop(e.target.files)} />
            {files.length > 0 && (
              <button onClick={() => setFiles([])} className="text-xs text-neutral-500 hover:text-white">clear</button>
            )}
          </div>

          {large && (
            <p className="text-xs text-amber-400">large drop. encoding may feel slow. nothing is blocked.</p>
          )}

          <div className="relative h-48 overflow-hidden rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="absolute inset-0 flex items-center justify-center gap-4 px-8 overflow-x-auto">
              <AnimatePresence>
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    initial={{ opacity: 0, y: 20, scale: 0.9, rotateY: -15 }}
                    animate={{ opacity: 1, y: 0, scale: 1 - i * 0.03, rotateY: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 110, damping: 18, delay: i * 0.06 }}
                    className="glass rounded-2xl p-5 text-sm truncate min-w-[140px] shrink-0 shadow-lg"
                    style={{ zIndex: files.length - i, marginLeft: i > 0 ? '-20px' : 0 }}
                  >
                    {f.name}
                  </motion.div>
                ))}
              </AnimatePresence>
              {files.length === 0 && (
                <p className="text-neutral-600 text-sm">files settle here in layers</p>
              )}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={uploading}
            className="w-full py-3.5 rounded-full bg-[#5AC8FA] text-black text-sm font-medium transition disabled:opacity-50"
          >
            {uploading ? 'sharing…' : 'publish horizon'}
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-red-400 mt-6">
              {error}
            </motion.p>
          )}
          {result && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8 mt-8 text-center space-y-4">
              <p className="text-sm text-neutral-400">discord-ready horizon</p>
              <p className="text-lg font-medium">{result.count} item{result.count > 1 ? 's' : ''} published</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <button onClick={() => navigator.clipboard.writeText(result.url)} className="px-6 py-2.5 rounded-full bg-white/10 text-sm hover:bg-white/15 transition">
                copy share link
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button onClick={() => navigate('home')} className="mt-12 text-sm text-neutral-500 hover:text-white transition block mx-auto">
          ← back home
        </button>
      </div>
    </div>
  );
}
