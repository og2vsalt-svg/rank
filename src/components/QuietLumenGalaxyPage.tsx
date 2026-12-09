import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta, shareUrls } from '../lib/cloudShare';
import Navbar from './Navbar';

export default function QuietLumenGalaxyPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(10).then(setRecent).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 20));
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 20));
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
        meta: { desk: 'quietlumengalaxy' },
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
      listPublicShares(10).then(setRecent).catch(() => {});
    }
  };

  const hasLarge = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="min-h-screen pt-28 px-5 pb-20 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="space-y-12"
        >
          <div className="text-center">
            <p className="text-xs tracking-widest text-[#5AC8FA] uppercase">quiet lumen galaxy</p>
            <h1 className="text-6xl font-semibold tracking-tight text-white mt-2 leading-none">Living galaxy of light.</h1>
            <p className="text-neutral-400 mt-5 text-sm max-w-lg mx-auto">Drop local files into a living galaxy of frosted glass orbs. They settle with staggered Apple-style springs. Shared title, quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.</p>
          </div>

          <motion.div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            animate={dragging ? { scale: 1.02 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 17 }}
            className="relative glass rounded-[3rem] p-20 text-center border-2 border-dashed cursor-pointer overflow-hidden"
            style={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.14)' }}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <div className="absolute inset-0 opacity-40 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at 20% 30%, ${accent}30, transparent 55%), radial-gradient(ellipse at 80% 70%, ${accent}20, transparent 45%)` }}
            />
            <p className="relative text-neutral-100 text-lg">{files.length ? `${files.length} orb${files.length > 1 ? 's' : ''} in the galaxy` : 'Drop files into the galaxy'}</p>
            {files.length > 0 && (
              <ul className="relative mt-7 space-y-1.5 text-xs text-neutral-400 max-w-md mx-auto">
                {files.slice(0, 6).map((f, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                    {f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB
                  </motion.li>
                ))}
                {files.length > 6 && <li className="text-neutral-500">and {files.length - 6} more…</li>}
              </ul>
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
              placeholder="Galaxy caption for Discord cards"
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
            className="w-full py-5 bg-[#5AC8FA] text-black rounded-full text-base font-medium disabled:opacity-40 transition-opacity shadow-lg shadow-[#5AC8FA]/20"
          >
            {busy ? 'Settling into the galaxy…' : 'Publish to the galaxy'}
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
                <p className="text-xs text-neutral-500 text-center tracking-wider">Discord-ready galaxy links</p>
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
              <p className="text-xs tracking-widest text-neutral-500 uppercase mb-5">Recent galaxy orbs</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recent.map((s) => (
                  <motion.button
                    key={s.id}
                    whileHover={{ y: -5, scale: 1.03 }}
                    onClick={() => navigate('share', s.id)}
                    className="glass rounded-2xl p-4 text-left"
                  >
                    <p className="text-sm text-white truncate">{s.name}</p>
                    <p className="text-xs text-neutral-500 mt-1.5">{s.caption || 'shared in the galaxy'}</p>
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
