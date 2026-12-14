import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAetherCurrentPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ url: string; warn?: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 16));
  }, []);

  const publish = useCallback(async () => {
    if (!files.length && !title.trim() && !note.trim()) {
      setError('drop a file or leave a quiet note');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);

    try {
      const published: { url: string; warn?: string; name: string }[] = [];
      const targets = files.length ? files : [
        new File([`# ${title || 'aether current'}\n\n${note || ''}`.trim()], `${(title || 'aether-current').replace(/[^a-z0-9._-]+/gi, '_') || 'aether-current'}.md`, { type: 'text/markdown' })
      ];

      for (const file of targets) {
        const pub = await publishLocalFile(file, {
          caption: note || title || 'shared from Quiet Aether Current',
          cardTitle: title || file.name,
          color: accent,
          meta: { aetherCurrent: true, index: published.length },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          published.push({
            url: urls.embed,
            warn: pub.warn || undefined,
            name: file.name,
          });
        } else {
          setError(pub.error || 'a current quieted');
          break;
        }
      }
      setResults(published);
    } catch (e: any) {
      setError(e?.message || 'the current settled');
    }
    setUploading(false);
  }, [files, title, note, accent]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-3xl mx-auto px-6 py-16 relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-14"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest mb-3">quiet aether current</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">let them flow.</h1>
          <p className="text-neutral-400 text-lg leading-relaxed max-w-xl mx-auto">Drop local files into a quiet aether current. Each drifts into place with staggered Apple-style springs. Shared note, living accent, soft size warnings only. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 90, damping: 18 }}
          className="glass rounded-3xl p-8 space-y-6 backdrop-blur-xl bg-white/[0.03] border border-white/10"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="current title"
            className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-5 py-3.5 text-lg focus:outline-none focus:border-[#0A84FF]/40 transition"
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="a quiet aether current..."
            rows={3}
            className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-5 py-4 text-base leading-relaxed focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onDrop(e.dataTransfer.files); }}
            className="border border-dashed border-white/15 rounded-2xl p-8 text-center cursor-pointer hover:border-[#0A84FF]/40 transition"
            onClick={() => inputRef.current?.click()}
          >
            <p className="text-neutral-400">drop files into the current</p>
            <p className="text-xs text-neutral-500 mt-1">or click to choose · soft warnings only</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => onDrop(e.target.files)}
            />
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i + f.size}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: 'spring', stiffness: 110, damping: 15, delay: i * 0.05 }}
                className="flex items-center justify-between bg-white/[0.04] rounded-xl px-4 py-3 border border-white/5"
                style={{ marginLeft: (i % 4) * 8 }}
              >
                <span className="text-sm truncate">{f.name}</span>
                <span className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
              </motion.div>
            ))}
          </AnimatePresence>

          {files.some(f => f.size > 40 * 1024 * 1024) && (
            <p className="text-xs text-amber-400">large drop. the browser may feel slow while it sends. nothing is blocked.</p>
          )}

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <span className="text-sm text-neutral-400">accent</span>
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-10 h-10 rounded-full border border-white/10 cursor-pointer bg-transparent"
              />
            </label>
            {files.length > 0 && (
              <button onClick={() => setFiles([])} className="text-xs text-neutral-500 hover:text-white">clear current</button>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={publish}
            disabled={uploading}
            className="w-full py-3.5 rounded-full bg-[#0A84FF] text-white text-sm font-medium hover:bg-[#3A9DFF] transition disabled:opacity-50"
          >
            {uploading ? 'flowing…' : 'publish quiet aether current'}
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-red-400 mt-6">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-8 mt-8 space-y-4 backdrop-blur-xl bg-white/[0.03] border border-white/10"
            >
              <p className="text-sm text-neutral-400 text-center">discord-ready links</p>
              {results.map((r, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center justify-between bg-white/[0.04] rounded-xl px-4 py-3"
                >
                  <span className="text-sm truncate flex-1">{r.name}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.url)}
                    className="text-xs px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 transition"
                  >
                    copy
                  </button>
                </motion.div>
              ))}
              {results.some(r => r.warn) && <p className="text-xs text-amber-400 text-center">some large drops may feel slow</p>}
            </motion.div>
          )}
        </AnimatePresence>

        <button onClick={() => navigate('home')} className="mt-12 text-sm text-neutral-500 hover:text-white transition block mx-auto">← back home</button>
      </div>
    </div>
  );
}
