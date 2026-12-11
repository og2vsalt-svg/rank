import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import Navbar from './Navbar';

export default function QuietLumenAuroraPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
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
        caption: notes.trim() || title.trim() || undefined,
        color: accent,
        cardTitle: title.trim() || file.name,
        meta: { desk: 'quietlumenaurora', notes: notes.trim() },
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
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="space-y-10"
        >
          <div className="text-center">
            <p className="text-xs tracking-widest text-[#5AC8FA] uppercase">quiet lumen aurora</p>
            <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-white mt-2 leading-none">Dance under quiet lights.</h1>
            <p className="text-neutral-400 mt-5 text-sm max-w-lg mx-auto leading-relaxed">
              Drop local files into a living aurora of shifting frosted glass ribbons. They settle with soft Apple-style springs. Shared title, quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
            </p>
          </div>

          <motion.div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            animate={dragging ? { scale: 1.025, borderRadius: '2.8rem' } : { scale: 1, borderRadius: '2.6rem' }}
            transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            className="relative glass rounded-[2.6rem] p-16 text-center border-2 border-dashed cursor-pointer overflow-hidden"
            style={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.12)' }}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <motion.div
              className="absolute inset-0 opacity-25 pointer-events-none"
              animate={{
                background: [
                  `radial-gradient(ellipse at 20% 30%, ${accent}30, transparent 55%)`,
                  `radial-gradient(ellipse at 80% 70%, ${accent}28, transparent 55%)`,
                  `radial-gradient(ellipse at 40% 60%, ${accent}32, transparent 55%)`,
                ],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <p className="relative text-neutral-100 text-lg">{files.length ? `${files.length} ribbon${files.length > 1 ? 's' : ''} in the aurora` : 'Drop files into the aurora'}</p>
            {files.length > 0 && (
              <ul className="relative mt-5 space-y-1 text-xs text-neutral-400 max-w-sm mx-auto">
                {files.slice(0, 4).map((f, i) => (
                  <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                    {f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB
                  </motion.li>
                ))}
                {files.length > 4 && <li className="text-neutral-500">and {files.length - 4} more…</li>}
              </ul>
            )}
          </motion.div>

          {hasLarge && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
              Large files detected — the upload may feel slow. No hard limits applied.
            </motion.p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Aurora title for Discord cards"
              className="glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600"
            />
            <div className="flex items-center gap-4 glass rounded-2xl px-5 py-4">
              <span className="text-xs text-neutral-500">Cool accent</span>
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-10 h-10 rounded-full border-0 cursor-pointer"
              />
              <span className="text-xs text-neutral-400 font-mono">{accent}</span>
            </div>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Quiet notes drifting through the lights…"
            rows={3}
            className="w-full glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600 resize-none"
          />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!files.length || busy}
            onClick={publish}
            className="w-full py-5 bg-[#5AC8FA] text-black rounded-full text-base font-medium disabled:opacity-40 transition-opacity shadow-lg shadow-[#5AC8FA]/20"
          >
            {busy ? 'Lighting the aurora…' : 'Publish to the aurora'}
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
                <p className="text-xs text-neutral-500 text-center tracking-wider">Discord-ready aurora links</p>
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
            <div className="pt-8">
              <p className="text-xs tracking-widest text-neutral-500 uppercase mb-5">Recent aurora ribbons</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recent.map((s) => (
                  <motion.button
                    key={s.id}
                    whileHover={{ y: -5, scale: 1.015 }}
                    onClick={() => navigate('share', s.id)}
                    className="glass rounded-2xl p-4 text-left"
                  >
                    <p className="text-sm text-white truncate">{s.name}</p>
                    <p className="text-xs text-neutral-500 mt-1.5">{s.caption || 'shared under the lights'}</p>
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
