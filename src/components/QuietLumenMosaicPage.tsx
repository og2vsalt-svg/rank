import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLumenMosaicPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('Quiet mosaic');
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ url: string; warn?: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ACCENTS = ['#0A84FF', '#AF52DE', '#30D158', '#FF9F0A', '#FF375F', '#64D2FF', '#FFD60A'];

  const onDrop = useCallback((list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next]);
    setNotes((prev) => [...prev, ...next.map(() => '')]);
  }, []);

  const updateNote = (i: number, v: string) => {
    setNotes((prev) => prev.map((n, idx) => (idx === i ? v : n)));
  };

  const remove = (i: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setNotes((prev) => prev.filter((_, idx) => idx !== i));
  };

  const publish = useCallback(async () => {
    if (!files.length) {
      setError('drop at least one file');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    try {
      await addFiles(files, 'quietlumenmosaic');
      const out: { url: string; warn?: string; name: string }[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const note = notes[i] || '';
        const pub = await publishLocalFile(file, {
          caption: note || title,
          cardTitle: `${title} — ${file.name}`,
          color: accent,
          meta: { mosaic: true, index: i, note: note.slice(0, 2000) },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          out.push({ url: urls.embed, warn: pub.warn || undefined, name: file.name });
        }
      }
      setResults(out);
    } catch (e: any) {
      setError(e?.message || 'something went wrong');
    }
    setUploading(false);
  }, [files, notes, title, accent, addFiles]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-4xl mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-14"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">quiet lumen mosaic</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">drop into a living mosaic.</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">
            Files settle into frosted glass tiles with staggered springs. Per-file quiet notes, shared title and cool accent. Soft size warnings only. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <div className="space-y-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title for the mosaic"
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <div className="flex flex-wrap gap-2 justify-center">
            {ACCENTS.map((hex) => (
              <button
                key={hex}
                onClick={() => setAccent(hex)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${accent === hex ? 'border-white scale-110' : 'border-transparent opacity-70 hover:opacity-100'}`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onDrop(e.dataTransfer.files);
            }}
            className="border border-dashed border-white/10 rounded-3xl p-10 text-center cursor-pointer hover:border-white/20 transition bg-white/[0.015]"
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => onDrop(e.target.files)}
            />
            <p className="text-sm text-neutral-500">drop files or click to add to the mosaic</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i + f.size}
                  initial={{ opacity: 0, scale: 0.85, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.04 }}
                  className="relative bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-4 overflow-hidden"
                  style={{ boxShadow: `0 0 0 1px ${accent}22` }}
                >
                  <div className="aspect-square rounded-xl bg-white/5 mb-3 flex items-center justify-center text-xs text-neutral-500">
                    {f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : 'file'}
                  </div>
                  <p className="text-xs truncate mb-2">{f.name}</p>
                  <p className="text-[10px] text-neutral-500 mb-2">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="quiet note"
                    className="w-full bg-black/20 border border-white/5 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-white/20"
                  />
                  <button
                    onClick={() => remove(i)}
                    className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {files.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={publish}
              disabled={uploading}
              className="w-full py-3.5 rounded-2xl text-white text-sm font-medium disabled:opacity-50 transition"
              style={{ backgroundColor: accent }}
            >
              {uploading ? 'settling…' : `publish mosaic (${files.length})`}
            </motion.button>
          )}
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-center text-sm text-red-400">
            {error}
          </motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 space-y-3"
            >
              <p className="text-sm text-neutral-400 text-center mb-4">mosaic ready — each tile has its own Discord embed</p>
              {results.map((r, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-sm truncate">{r.name}</p>
                    {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.url)}
                    className="px-4 py-1.5 rounded-full text-white text-xs font-medium shrink-0"
                    style={{ backgroundColor: accent }}
                  >
                    copy link
                  </button>
                </div>
              ))}
              <button onClick={() => navigate('home')} className="block mx-auto mt-4 text-xs text-neutral-500 hover:text-white">
                back
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
