import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function EchoCascadePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Echo Cascade');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [files, setFiles] = useState<File[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; url: string; warn?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((list: FileList | File[]) => {
    const next = Array.from(list || []);
    if (!next.length) return;
    setFiles((prev) => [...prev, ...next]);
    setError(null);
  }, []);

  const publishAll = useCallback(async () => {
    if (!files.length) {
      setError('drop at least one local file');
      return;
    }
    setPublishing(true);
    setError(null);
    setResults([]);
    const made: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const warn = file.size > 40 * 1024 * 1024 ? 'large drop. the browser may feel slow while it sends. no hard cap.' : undefined;
      try {
        const pub = await publishLocalFile(file, {
          caption: caption || title,
          cardTitle: `${title} — ${file.name}`,
          color: accent,
          meta: { kind: 'echo-cascade', index: i, total: files.length },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          made.push({ id: pub.id, name: file.name, url: urls.embed, warn: pub.warn || warn });
        } else {
          setError(pub.error || `could not publish ${file.name}`);
          break;
        }
      } catch (e: any) {
        setError(e?.message || 'something went quiet');
        break;
      }
    }
    setResults(made);
    setPublishing(false);
  }, [files, title, caption, accent]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">echo cascade</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 leading-tight">files cascade.<br />each finds its own echo.</h1>
          <p className="text-neutral-400 text-base max-w-xl mx-auto leading-relaxed">Shape a shared title, caption, and accent. Drop one or many local files. They settle with staggered Apple-style springs. Each becomes its own permanent Discord-ready link. Soft size warnings only — no hard limits, no boosting. Prior desks remain untouched.</p>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18 }}
            className="md:col-span-3 glass rounded-3xl p-6 space-y-5"
          >
            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">shared title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/40 transition"
                placeholder="Echo Cascade"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">caption</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/40 resize-none leading-relaxed"
                placeholder="A quiet cascade of files."
              />
            </div>
            <div className="flex items-center gap-4">
              <label className="block text-xs text-neutral-500">accent</label>
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-9 h-9 rounded-lg cursor-pointer border border-white/10"
              />
              <span className="text-xs text-neutral-500">{accent}</span>
            </div>
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs px-4 py-2 rounded-full border border-white/15 hover:border-white/30 transition"
              >
                drop local files
              </button>
              <input
                ref={fileRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && onDrop(e.target.files)}
              />
            </div>

            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22, delay: i * 0.04 }}
                  className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-2.5 text-sm"
                >
                  <span className="truncate">{f.name}</span>
                  <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-xs text-neutral-500 hover:text-white ml-3">remove</button>
                </motion.div>
              ))}
            </AnimatePresence>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={publishAll}
              disabled={publishing || !files.length}
              className="w-full py-3.5 rounded-full text-white text-sm font-medium disabled:opacity-40 transition"
              style={{ background: accent }}
            >
              {publishing ? 'cascading…' : `publish ${files.length || ''} echo${files.length === 1 ? '' : 'es'}`}
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18, delay: 0.08 }}
            className="md:col-span-2 flex items-start justify-center pt-2"
          >
            <div className="w-full rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Untitled'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-6 whitespace-pre-wrap">{caption || 'Your cascade will appear here.'}</div>
                {files.length > 0 && <div className="mt-2 text-[10px] text-[#a3a6aa]">{files.length} file{files.length === 1 ? '' : 's'}</div>}
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready</div>
              </div>
            </div>
          </motion.div>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-red-400 mt-8">{error}</motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="mt-10 glass rounded-3xl p-6"
            >
              <p className="text-sm text-neutral-400 mb-4 text-center">cascaded. each link carries a polished Discord embed.</p>
              <div className="space-y-2">
                {results.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-sm bg-white/5 rounded-xl px-4 py-2.5">
                    <span className="truncate">{r.name}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(r.url)}
                      className="text-xs px-3 py-1 rounded-full text-white"
                      style={{ background: accent }}
                    >
                      copy
                    </button>
                  </div>
                ))}
              </div>
              {results.some((r) => r.warn) && (
                <p className="text-xs text-amber-400 mt-3 text-center">some drops were large. the browser may feel slow. no hard cap.</p>
              )}
              <button onClick={() => navigate('home')} className="block mx-auto mt-4 text-xs text-neutral-500 hover:text-white">← back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
