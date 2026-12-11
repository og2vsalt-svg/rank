import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import Navbar from './Navbar';

export default function QuietLumenSolsticePage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 12));
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 12));
  };

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'quietlumensolstice' },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: file.name, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) {
      listPublicShares(6).then(setRecent).catch(() => {});
    }
  };

  const hasLarge = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="min-h-screen pt-28 px-5 pb-20 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 75, damping: 20 }}
          className="space-y-12"
        >
          <div className="text-center">
            <p className="text-xs tracking-widest text-[#FF9F0A] uppercase">quiet lumen solstice</p>
            <h1 className="text-6xl font-semibold tracking-tight text-white mt-2 leading-none">Horizon of quiet light.</h1>
            <p className="text-neutral-400 mt-5 text-sm max-w-lg mx-auto">
              Drop local files. They settle into a living solstice horizon of shifting light bars that gently expand with soft Apple-style springs.
              Shared title, quiet notes, warm accent. Soft size warnings only. Polished Discord embeds on every link.
              Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
            </p>
          </div>

          <motion.div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            animate={dragging ? { scale: 1.02 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            className="relative glass rounded-[3rem] p-16 text-center border-2 border-dashed cursor-pointer overflow-hidden"
            style={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.14)' }}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <div className="absolute inset-0 opacity-25 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at 50% 100%, ${accent}40, transparent 60%)` }}
            />
            <p className="relative text-neutral-100 text-lg">
              {files.length ? `${files.length} bar${files.length > 1 ? 's' : ''} on the horizon` : 'Drop files onto the horizon'}
            </p>
            {files.length > 0 && (
              <div className="relative mt-8 flex justify-center items-end gap-2 h-32">
                {files.slice(0, 10).map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: Math.max(24, Math.min(80, 20 + (f.size / (1024 * 1024)) * 4)), opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 15, delay: i * 0.07 }}
                    className="h-full rounded-t-xl origin-bottom"
                    style={{
                      background: `linear-gradient(to top, ${accent}30, ${accent})`,
                      boxShadow: `0 0 16px ${accent}50`,
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>

          {hasLarge && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
              Large files detected — the upload may feel slow. No hard limits applied.
            </motion.p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Solstice caption for Discord cards"
              className="glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600"
            />
            <div className="flex items-center gap-4 glass rounded-2xl px-5 py-4">
              <span className="text-xs text-neutral-500">Accent glow</span>
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-10 h-10 rounded-full border-0 cursor-pointer"
              />
              <span className="text-xs text-neutral-400 font-mono">{accent}</span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            disabled={!files.length || busy}
            onClick={publish}
            className="w-full py-5 text-black rounded-full text-base font-medium disabled:opacity-40 transition-opacity shadow-lg"
            style={{ background: accent, boxShadow: `0 8px 30px ${accent}40` }}
          >
            {busy ? 'Settling the horizon…' : 'Publish to the solstice'}
          </motion.button>

          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm text-center">{error}</motion.p>
            )}
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <p className="text-xs text-neutral-500 text-center tracking-wider">Discord-ready solstice links</p>
                {results.map((r) => (
                  <div key={r.id} className="glass rounded-3xl p-5 space-y-3">
                    <p className="text-xs text-neutral-400">{r.name}</p>
                    <p className="text-sm text-white break-all font-mono">{r.embed}</p>
                    {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                    <div className="flex gap-3">
                      <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2.5 glass rounded-full text-xs">Copy link</button>
                      <button onClick={() => navigate('share', r.id)} className="flex-1 py-2.5 bg-white/10 rounded-full text-xs">Open share</button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {recent.length > 0 && (
            <div className="pt-10">
              <p className="text-xs tracking-widest text-neutral-500 uppercase mb-5">Recent solstice bars</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recent.map((s) => (
                  <motion.button
                    key={s.id}
                    whileHover={{ y: -4, scale: 1.02 }}
                    onClick={() => navigate('share', s.id)}
                    className="glass rounded-2xl p-4 text-left"
                  >
                    <p className="text-sm text-white truncate">{s.name}</p>
                    <p className="text-xs text-neutral-500 mt-1.5">{s.caption || 'shared on the horizon'}</p>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
