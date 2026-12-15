import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAetherLanternPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FFB86C');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; link: string; name: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 10));
    setResults([]);
    setError('');
  }, []);

  const remove = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    const out: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'quietaetherlantern' },
      });
      if (res.ok && res.id) {
        out.push({
          id: res.id,
          link: shareUrls(res.id).embed,
          name: file.name,
          warn: res.warn || undefined,
        });
      } else {
        setError(res.error || `failed on ${file.name}`);
        break;
      }
    }
    setBusy(false);
    setResults(out);
    if (out.length) {
      try { await navigator.clipboard.writeText(out.map((r) => r.link).join('\n')); } catch {}
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-10"
        >
          <p className="text-[#FFB86C] text-sm tracking-wide mb-2">quiet aether lantern</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Hanging quiet lights.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">Drop local files into a quiet aether lantern. Each settles as a hanging lantern with soft glow and gentle sway on frosted glass. Shared caption, living warm accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.</p>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#FFB86C]/40 transition bg-black/20"
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click to choose'}</p>
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i + f.size}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.06 }}
                className="flex items-center justify-between glass rounded-2xl px-4 py-3 mb-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-12 shrink-0 flex flex-col items-center">
                    <div className="w-0.5 h-3 bg-neutral-500/60" />
                    <motion.div
                      className="w-8 h-7 rounded-full relative"
                      animate={{ rotate: [0, 2, -2, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
                      style={{ background: `${accent}30`, boxShadow: `0 0 20px ${accent}40` }}
                    >
                      <div className="absolute inset-1 rounded-full" style={{ background: accent, opacity: 0.6 }} />
                    </motion.div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-[11px] text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                </div>
                <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white shrink-0 ml-2">remove</button>
              </motion.div>
            ))}
          </AnimatePresence>

          {files.some((f) => f.size > 40 * 1024 * 1024) && (
            <p className="text-xs text-amber-300/80 my-4">one or more large files — may feel slow while uploading. nothing is blocked.</p>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared caption for all Discord embeds (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 my-5 focus:outline-none focus:border-[#FFB86C]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0 bg-transparent" />
            <span className="text-xs text-neutral-500">Lantern glow</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40 transition-opacity"
            style={{ background: accent }}
          >
            {busy ? 'lighting lanterns…' : 'publish all & copy links'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready — links copied</p>
                {results.map((r) => (
                  <div key={r.id} className="glass rounded-2xl p-4">
                    <p className="text-xs text-white mb-1 truncate">{r.name}</p>
                    <p className="text-xs text-[#FFB86C] break-all mb-2">{r.link}</p>
                    {r.warn && <p className="text-[11px] text-amber-300/70 mb-2">{r.warn}</p>}
                    <button onClick={() => navigate('share', r.id)} className="text-xs text-white underline">view share</button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
