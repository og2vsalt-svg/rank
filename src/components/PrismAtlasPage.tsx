import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

const PRISM = ['#FF2D55', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#0A84FF', '#5856D6', '#AF52DE', '#FF2D92'];

export default function PrismAtlasPage() {
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const list = await listPublicShares(36);
    setShares(list);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    setFiles(prev => [...prev, ...arr]);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 50 * 1024 * 1024 ? 'Large prism drop — may feel slower to settle. No hard limits.' : null);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const outs: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const color = PRISM[i % PRISM.length];
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || 'settled into the prism atlas',
          color,
          cardTitle: file.name,
          meta: { desk: 'prismatlas', accent: color },
        });
        outs.push({ link: res.embed, error: res.error, name: file.name });
      } catch (e: any) {
        outs.push({ error: e.message, name: file.name });
      }
    }
    setResults(outs);
    setFiles([]);
    setCaption('');
    setBusy(false);
    load();
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2 text-indigo-300">Prism Atlas</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3">Living spectrum of shared light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Recent shares float in a quiet prism atlas. Drop local files to add your own with staggered spectrum accents. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-white/12 rounded-3xl p-12 text-center mb-8 cursor-pointer hover:border-white/25 transition bg-black/20"
        >
          <p className="text-neutral-300 text-[15px]">Drop any files to settle into the atlas</p>
          <p className="text-neutral-500 text-sm mt-1">or click to browse. No hard limits.</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && onFiles(e.target.files)}
          />
        </div>

        {files.length > 0 && (
          <div className="mb-8 max-w-2xl mx-auto">
            <div className="space-y-2 mb-4">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.03 }}
                  className="glass rounded-2xl px-4 py-3 text-sm text-neutral-300 flex justify-between items-center"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ background: PRISM[i % PRISM.length] }}
                    />
                    <span className="truncate">{f.name}</span>
                  </div>
                  <span className="text-xs text-neutral-500 shrink-0 ml-2">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </motion.div>
              ))}
            </div>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared caption (optional)"
              rows={2}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition resize-none"
            />
            {warn && <p className="text-[13px] text-amber-300/80 mb-4">{warn}</p>}
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={publish}
              disabled={busy}
              className="w-full rounded-2xl py-3.5 text-[15px] font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-500 disabled:opacity-40 transition shadow-xl"
            >
              {busy ? 'Settling into prism…' : `Publish ${files.length} to atlas`}
            </motion.button>
          </div>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10 max-w-2xl mx-auto space-y-3"
            >
              {results.map((r, i) => (
                <div key={i} className="glass rounded-2xl p-4">
                  <p className="text-sm text-neutral-300 mb-1">{r.name}</p>
                  {r.link ? (
                    <>
                      <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-indigo-300 break-all">{r.link}</a>
                      <p className="text-xs text-neutral-500 mt-1">Discord embed ready</p>
                    </>
                  ) : (
                    <p className="text-sm text-red-400">{r.error}</p>
                  )}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {shares.map((s, i) => (
            <motion.a
              key={s.id}
              href={`/s/${s.id}`}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18, delay: Math.min(i * 0.025, 0.6) }}
              whileHover={{ scale: 1.04, y: -6 }}
              className="glass rounded-3xl overflow-hidden aspect-square flex flex-col group relative"
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{ background: s.color || PRISM[i % PRISM.length] }}
              />
              {s.type?.startsWith('image/') && s.fileUrl ? (
                <img
                  src={s.fileUrl}
                  alt={s.name}
                  className="flex-1 object-cover w-full relative z-10"
                  loading="lazy"
                />
              ) : (
                <div className="flex-1 grid place-items-center relative z-10 text-neutral-300 text-xs px-4 text-center">
                  <div>
                    <div
                      className="w-8 h-8 rounded-full mx-auto mb-2"
                      style={{ background: s.color || PRISM[i % PRISM.length] }}
                    />
                    {s.name || 'file'}
                  </div>
                </div>
              )}
              <div className="p-3 bg-black/50 relative z-10">
                <p className="text-xs text-neutral-100 truncate font-medium">{s.name}</p>
                <p className="text-[10px] text-neutral-400 mt-0.5 truncate">{s.caption || 'prism share'}</p>
              </div>
            </motion.a>
          ))}
        </div>

        {shares.length === 0 && (
          <p className="text-center text-neutral-500 text-sm mt-16">The atlas is quiet. Drop something to begin.</p>
        )}
      </div>
    </div>
  );
}
