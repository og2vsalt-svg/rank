import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenStackPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Lumen Stack');
  const [caption, setCaption] = useState('A quiet stack of moments.');
  const [accent, setAccent] = useState('#0A84FF');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ name: string; id: string; warn?: string; url: string; size: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).filter(f => f.type.startsWith('image/') || true);
    setFiles((prev) => [...prev, ...next].slice(0, 12));
  }, []);

  const publish = useCallback(async () => {
    if (files.length === 0) {
      setError('drop some images to stack');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    const stackId = Date.now().toString(36);
    const newResults: typeof results = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(Math.round(((i + 0.5) / files.length) * 100));
      try {
        const pub = await publishLocalFile(file, {
          caption: caption || title,
          cardTitle: `${title} — ${i + 1}`,
          color: accent,
          meta: { stackId, index: i, total: files.length, desk: 'lumenstack' },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            warn: pub.warn || undefined,
            url: urls.app || urls.embed,
            size: file.size,
          });
        } else {
          setError(pub.error || 'publish failed');
        }
      } catch (e: any) {
        setError(e?.message || 'error');
      }
    }
    setResults(newResults);
    setUploading(false);
    setProgress(100);
    await addFiles(files, 'lumenstack');
  }, [files, title, caption, accent, addFiles]);

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 68, damping: 16 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Lumen Stack</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Stack the quiet.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local images. They settle into a physical stack with soft offsets. Publish the whole stack. Soft size warnings only. Every link ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <div className="space-y-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Stack title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              placeholder="Shared caption for the embeds"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
            />
          </div>

          <div className="flex items-center gap-3 mb-5">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="flex-1 border-2 border-dashed border-white/10 rounded-2xl py-3 text-sm text-neutral-300 hover:border-[#0A84FF]/40 transition"
            >
              {files.length ? `${files.length} photo${files.length > 1 ? 's' : ''} in the stack` : 'Drop images to stack'}
            </button>
            <input ref={inputRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => e.target.files && handleFiles(e.target.files)} />
          </div>

          {files.length > 0 && (
            <div className="relative h-48 mb-6 flex justify-center items-end">
              {files.slice(0, 6).map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: (i - 2) * 4 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 14, delay: i * 0.05 }}
                  className="absolute w-32 h-40 bg-white rounded-lg shadow-2xl border-4 border-white overflow-hidden"
                  style={{ left: `calc(50% - 64px + ${(i - 2.5) * 12}px)`, bottom: `${i * 4}px` }}
                >
                  <div className="w-full h-full bg-neutral-200 flex items-center justify-center text-[10px] text-neutral-500 p-1 text-center">
                    {f.name.slice(0, 12)}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {uploading && (
            <div className="mb-5 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#0A84FF]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={uploading || files.length === 0}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {uploading ? `Stacking… ${progress}%` : 'Publish the stack'}
          </motion.button>

          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>
            )}
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-2"
              >
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => navigate('share', r.id)}
                    className="block w-full text-left text-sm text-[#0A84FF] hover:underline truncate"
                  >
                    {r.name} → {r.url} {r.warn && `(• ${r.warn})`}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every stacked link</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
