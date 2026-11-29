import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAtlasPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Quiet Atlas');
  const [caption, setCaption] = useState('A quiet collection of moments.');
  const [accent, setAccent] = useState('#64D2FF');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ id: string; url: string; warn?: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) setFiles((prev) => [...prev, ...list]);
    e.target.value = '';
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const handlePublish = useCallback(async () => {
    if (files.length === 0) {
      setError('drop at least one local file');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(5);

    try {
      await addFiles(files, 'quietatlas');
      const out: typeof results = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(10 + Math.floor((i / files.length) * 80));
        const pub = await publishLocalFile(file, {
          caption: caption || file.name,
          cardTitle: `${title} — ${file.name}`,
          color: accent,
          meta: { kind: 'quiet-atlas', index: i, total: files.length },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          out.push({
            id: pub.id,
            url: urls.embed,
            warn: pub.warn || undefined,
            name: file.name,
          });
        } else {
          setError(pub.error || `could not publish ${file.name}`);
          break;
        }
      }
      setResults(out);
      setProgress(100);
    } catch (e: any) {
      setError(e?.message || 'something went quiet');
    }
    setUploading(false);
  }, [files, title, caption, accent, addFiles]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#64D2FF] text-sm tracking-wide mb-3">quiet atlas</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 leading-tight">map a quiet collection.<br />share each point.</h1>
          <p className="text-neutral-400 text-base max-w-xl mx-auto leading-relaxed">Shape a shared title, caption, and accent. Drop one or many local files. They settle into a living atlas with staggered Apple-style springs. Each becomes its own permanent Discord-ready link. Soft size warnings only — no hard limits. Prior desks remain untouched.</p>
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
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40 transition"
                placeholder="Quiet Atlas"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">caption</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40 resize-none leading-relaxed"
                placeholder="A quiet collection."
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
              <input ref={fileRef} type="file" multiple className="hidden" onChange={onFiles} />
            </div>

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  {files.map((f, i) => (
                    <motion.div
                      key={f.name + i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.04 }}
                      className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs"
                    >
                      <span className="truncate max-w-[220px]">{f.name}</span>
                      <button onClick={() => removeFile(i)} className="text-neutral-500 hover:text-white ml-2">×</button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handlePublish}
              disabled={uploading || files.length === 0}
              className="w-full py-3.5 rounded-full text-black text-sm font-medium disabled:opacity-40 transition"
              style={{ background: accent }}
            >
              {uploading ? `mapping… ${progress}%` : 'publish atlas'}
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
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-4 whitespace-pre-wrap">{caption || 'Your atlas caption.'}</div>
                <div className="mt-2 text-[10px] text-[#a3a6aa]">{files.length} point{files.length === 1 ? '' : 's'}</div>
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
              className="mt-10 glass rounded-3xl p-6 space-y-4"
            >
              <p className="text-sm text-neutral-400 text-center">atlas published. each link carries a polished Discord embed.</p>
              {results.some((r) => r.warn) && (
                <p className="text-xs text-amber-400 text-center">some larger files may feel slow in the browser. no hard limits.</p>
              )}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {results.map((r) => (
                  <div key={r.id} className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs">
                    <span className="truncate max-w-[200px]">{r.name}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(r.url)}
                      className="text-[#64D2FF] hover:underline"
                    >
                      copy
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('home')} className="block mx-auto text-xs text-neutral-500 hover:text-white">← back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
