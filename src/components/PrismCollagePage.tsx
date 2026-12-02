import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PrismCollagePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('Prism Collage');
  const [caption, setCaption] = useState('A quiet arrangement of moments.');
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ name: string; id: string; url: string; warn?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).filter(f => f.type.startsWith('image/'));
    setFiles(prev => [...prev, ...next].slice(0, 12));
  }, []);

  const publish = useCallback(async () => {
    if (!files.length) {
      setError('drop a few images first');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    const newResults = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(Math.round(((i + 0.5) / files.length) * 100));
      try {
        const pub = await publishLocalFile(file, {
          caption: caption || title,
          cardTitle: `${title} — ${file.name}`,
          color: accent,
          meta: { desk: 'prismcollage', index: i },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            url: urls.embed,
            warn: pub.warn || undefined,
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
  }, [files, title, caption, accent]);

  const remove = (idx: number) => setFiles(f => f.filter((_, i) => i !== idx));

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Prism Collage</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Arrange quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local images. They settle into a living collage with soft rotations. Publish each as a polished share. Soft size warnings only. Every link ships with Discord embeds. Apple-style springs on frosted glass.
          </p>

          <div className="space-y-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Collage title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              placeholder="Shared caption for embeds"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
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
              {files.length ? `${files.length} image${files.length > 1 ? 's' : ''}` : 'Drop or choose images'}
            </button>
            <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && handleFiles(e.target.files)} />
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              <AnimatePresence>
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    initial={{ opacity: 0, scale: 0.92, rotate: -3 }}
                    animate={{ opacity: 1, scale: 1, rotate: (i % 5 - 2) * 1.5 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 16 }}
                    className="relative aspect-square rounded-2xl overflow-hidden bg-white/5 group"
                  >
                    <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => remove(i)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 transition"
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {uploading && (
            <div className="mb-5 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full"
                style={{ background: accent }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 90, damping: 20 }}
              />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={uploading || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {uploading ? `Publishing… ${progress}%` : 'Publish the collage'}
          </motion.button>

          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>
            )}
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-2">
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => navigate('share', r.id)}
                    className="block w-full text-left text-sm text-[#0A84FF] hover:underline truncate"
                  >
                    {r.name} → {r.url} {r.warn && `· ${r.warn}`}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
