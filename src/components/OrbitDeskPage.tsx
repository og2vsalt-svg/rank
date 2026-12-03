import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function OrbitDeskPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#30D158');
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
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 10));
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)].slice(0, 10));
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
        meta: { orbit: true },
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
    if (outs.length) listPublicShares(6).then(setRecent).catch(() => {});
  };

  const hasLarge = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-12"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#30D158] uppercase">orbit desk</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Files in quiet orbit.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop local files into a living orbit. Shared note and accent glow. Soft size warnings only. Polished Discord embeds on every link.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative glass rounded-full aspect-square max-w-md mx-auto flex items-center justify-center border-2 border-dashed cursor-pointer transition-all duration-300 ${dragging ? 'border-[#30D158] bg-white/8 scale-[1.02]' : 'border-white/15 hover:border-white/25'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
          <div className="text-center z-10">
            <p className="text-neutral-200 text-sm">{files.length ? `${files.length} in orbit` : 'Drop into orbit'}</p>
          </div>
          {files.slice(0, 8).map((f, i) => {
            const angle = (i / Math.max(files.length, 1)) * Math.PI * 2;
            const r = 110;
            return (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 140, damping: 16 }}
                className="absolute w-12 h-12 glass rounded-2xl flex items-center justify-center text-[10px] text-neutral-300 truncate px-1"
                style={{
                  left: `calc(50% + ${Math.cos(angle) * r}px - 24px)`,
                  top: `calc(50% + ${Math.sin(angle) * r}px - 24px)`,
                }}
              >
                {f.name.slice(0, 6)}
              </motion.div>
            );
          })}
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Large orbits — may feel slow. No hard limits.
          </motion.p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared orbit note"
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
            <span className="text-xs text-neutral-400">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={publish}
          className="w-full max-w-xl mx-auto block py-4 bg-[#30D158] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Settling orbits…' : 'Publish orbit links'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 max-w-xl mx-auto">
              <p className="text-xs text-neutral-500 text-center">Discord-ready orbit links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2">
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                    <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-6 max-w-xl mx-auto">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4 text-center">Recent orbits</p>
            <div className="grid grid-cols-2 gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -2 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-3 text-left"
                >
                  <p className="text-xs text-white truncate">{s.name}</p>
                  <p className="text-[11px] text-neutral-500 mt-1">{s.caption || 'orbiting'}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
