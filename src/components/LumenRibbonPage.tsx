import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenRibbonPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Lumen Ribbon');
  const [caption, setCaption] = useState('Light woven into a quiet ribbon.');
  const [accent, setAccent] = useState('#FF9F0A');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ id: string; url: string; warn?: string; name: string; size: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) setFiles((prev) => [...prev, ...list]);
    e.target.value = '';
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  const handlePublish = useCallback(async () => {
    if (files.length === 0) {
      setError('drop at least one local file');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(8);

    try {
      await addFiles(files, 'lumenribbon');
      const out: typeof results = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(15 + Math.floor((i / files.length) * 75));
        const pub = await publishLocalFile(file, {
          caption: caption || file.name,
          cardTitle: `${title} — ${file.name}`,
          color: accent,
          meta: { kind: 'lumen-ribbon', index: i, total: files.length },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          out.push({
            id: pub.id,
            url: urls.embed,
            warn: pub.warn || undefined,
            name: file.name,
            size: file.size,
          });
        } else {
          setError(pub.error || `could not publish ${file.name}`);
          break;
        }
      }
      setResults(out);
      setProgress(100);
    } catch (e: any) {
      setError(e?.message || 'the light dimmed for a moment');
    }
    setUploading(false);
  }, [files, title, caption, accent, addFiles]);

  const large = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 17 }}
          className="text-center mb-14"
        >
          <p className="text-[#FF9F0A] text-sm tracking-wide mb-3">lumen ribbon</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-5 leading-[1.02]">weave light<br />into a living ribbon.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">Shape a shared title, caption, and accent. Drop one or many local files. They settle into a vertical ribbon of light with staggered Apple-style springs. Each becomes its own permanent Discord-ready link. Soft size warnings only — no hard limits, no boosting. Prior desks remain untouched.</p>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18 }}
            className="md:col-span-3 glass rounded-3xl p-7 space-y-6"
          >
            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">shared title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A]/40 transition"
                placeholder="Lumen Ribbon"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-1.5">caption</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A]/40 resize-none leading-relaxed"
                placeholder="Light woven into a quiet ribbon."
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

            {large && (
              <p className="text-xs text-amber-400">large files detected. the browser may feel slow while sending. nothing is blocked.</p>
            )}

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2 max-h-48 overflow-y-auto pr-1"
                >
                  {files.map((f, i) => (
                    <motion.div
                      key={f.name + i}
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 140, damping: 16, delay: i * 0.045 }}
                      className="flex items-center justify-between bg-white/5 rounded-2xl px-3 py-2.5 text-xs"
                      style={{ borderLeft: `3px solid ${accent}` }}
                    >
                      <span className="truncate max-w-[220px]">{f.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-neutral-500">{prettySize(f.size)}</span>
                        <button onClick={() => removeFile(i)} className="text-neutral-500 hover:text-white">×</button>
                      </div>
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
              {uploading ? `weaving light… ${progress}%` : 'publish ribbon'}
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18, delay: 0.06 }}
            className="md:col-span-2 flex items-start justify-center pt-2"
          >
            <div className="w-full rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Untitled'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-5 whitespace-pre-wrap">{caption || 'Your ribbon of light.'}</div>
                <div className="mt-2 text-[10px] text-[#a3a6aa]">{files.length} strand{files.length === 1 ? '' : 's'}</div>
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready</div>
              </div>
            </div>
          </motion.div>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-red-400 mt-8">{error}</motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 18 }}
              className="mt-12 glass rounded-3xl p-7 space-y-5"
            >
              <p className="text-sm text-neutral-400 text-center">ribbon published. each link carries a polished Discord embed.</p>
              {results.some((r) => r.warn) && (
                <p className="text-xs text-amber-400 text-center">some larger files may feel slow in the browser. no hard limits.</p>
              )}
              <div className="space-y-2">
                {results.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, type: 'spring', stiffness: 130, damping: 17 }}
                    className="flex items-center justify-between bg-white/5 rounded-2xl px-4 py-3 text-sm"
                    style={{ borderLeft: `3px solid ${accent}` }}
                  >
                    <div className="min-w-0">
                      <p className="truncate">{r.name}</p>
                      <p className="text-xs text-neutral-500">{prettySize(r.size)}</p>
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(r.url)}
                      className="text-xs text-[#FF9F0A] hover:underline shrink-0 ml-3"
                    >
                      copy link
                    </button>
                  </motion.div>
                ))}
              </div>
              <button onClick={() => navigate('home')} className="block mx-auto text-xs text-neutral-500 hover:text-white mt-2">← back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
