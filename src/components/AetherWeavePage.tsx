import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function AetherWeavePage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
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
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">aether weave</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-2 leading-none">Weave files into a quiet ribbon.</h1>
          <p className="text-neutral-400 mt-4 text-sm max-w-md mx-auto">Drop local files. They settle with staggered springs along a living weave. Shared caption and accent. Soft size warnings only. Every link ships with a polished Discord embed. Apple-style springs on frosted glass.</p>
        </div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          animate={dragging ? { scale: 1.015, borderColor: accent } : { scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          className="relative glass rounded-[2.5rem] p-16 text-center border-2 border-dashed cursor-pointer overflow-hidden"
          style={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.12)' }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 80%, ${accent}33, transparent 60%)` }} />
          <p className="relative text-neutral-100 text-lg">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} in the weave` : 'Drop files into the weave'}</p>
          {files.length > 0 && (
            <div className="relative mt-8 flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
              {files.slice(0, 8).map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 12, opacity: 0, rotate: -2 }}
                  animate={{ y: 0, opacity: 1, rotate: (i % 2 === 0 ? 1 : -1) * 0.5 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 16, delay: i * 0.04 }}
                  className="glass px-3 py-1.5 rounded-full text-xs text-neutral-300"
                >
                  {f.name.length > 18 ? f.name.slice(0, 16) + '…' : f.name}
                </motion.div>
              ))}
              {files.length > 8 && <span className="text-xs text-neutral-500 self-center">+{files.length - 8}</span>}
            </div>
          )}
        </motion.div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Large files detected — the upload may feel slow. No hard limits applied.
          </motion.p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared weave caption for Discord cards"
            className="glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-4 glass rounded-2xl px-5 py-4">
            <span className="text-xs text-neutral-500">Accent</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-9 h-9 rounded-full border-0 cursor-pointer"
            />
            <span className="text-xs text-neutral-400 font-mono">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Weaving quietly…' : 'Publish the weave'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <p className="text-xs text-neutral-500 text-center tracking-wider">Discord-ready weave links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-2xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all font-mono">{r.embed}</p>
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
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent weaves</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -3 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left"
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{s.caption || 'woven share'}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
