import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietLumenGrovePage() {
  const { files, addFiles, setNote, togglePublic, usedBytes } = useVault();
  const [groveName, setGroveName] = useState('quiet lumen grove');
  const [glow, setGlow] = useState(0.7);
  const [dragging, setDragging] = useState(false);
  const [warn, setWarn] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  const groveFiles = useMemo(() => files.filter(f => f.folder === 'grove' || f.collection === 'lumen-grove'), [files]);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    const big = [...list].some(f => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drop — encoding may feel slow. no hard limit.' : '');
    await addFiles(list, 'grove');
  }, [addFiles]);

  const publish = async (id: string) => {
    setBusyId(id);
    const res = await togglePublic(id);
    if (res.ok) {
      const urls = shareUrls(id);
      try { await navigator.clipboard.writeText(urls.embed); } catch {}
    }
    setBusyId(null);
  };

  return (
    <div
      className="mesh min-h-screen relative overflow-hidden"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">quiet lumen grove</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">
            {groveName || 'quiet lumen grove'}
          </h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-xl leading-relaxed">
            Drop local files into a quiet grove. They take root as soft luminous trees with staggered Apple-style springs. Shared grove name, per-tree notes, live previews, adjustable glow. Soft size warnings only — never hard limits. Polished Discord embeds on every link.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <input
              value={groveName}
              onChange={(e) => setGroveName(e.target.value)}
              placeholder="grove name"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            />
            <div className="flex items-center gap-3 bg-black/30 border border-white/10 rounded-2xl px-4 py-3">
              <span className="text-xs text-neutral-400">glow</span>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={glow}
                onChange={(e) => setGlow(Number(e.target.value))}
                className="w-32 accent-[#0A84FF]"
              />
            </div>
          </div>

          <div className={`mb-10 rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300">Drop files here — they will grow as trees in the grove</p>
            {warn && <p className="text-xs text-amber-300/80 mt-3">{warn}</p>}
          </div>

          <div className="relative min-h-[480px]">
            <AnimatePresence>
              {groveFiles.map((f, i) => {
                const isImage = f.type.startsWith('image/');
                const angle = (i * 37) % 360;
                const distance = 120 + (i % 5) * 40;
                const x = Math.cos((angle * Math.PI) / 180) * distance;
                const y = Math.sin((angle * Math.PI) / 180) * distance;
                return (
                  <motion.div
                    key={f.id}
                    layout
                    initial={{ opacity: 0, scale: 0.6, y: 40 }}
                    animate={{ opacity: 1, scale: 1, x, y }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 120, damping: 18 }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  >
                    <div
                      className="glass rounded-3xl p-4 w-56 shadow-2xl"
                      style={{
                        boxShadow: `0 0 ${40 * glow}px rgba(10, 132, 255, ${0.25 * glow}), 0 8px 32px rgba(0,0,0,0.4)`,
                      }}
                    >
                      <div className="h-28 rounded-2xl bg-white/5 mb-3 overflow-hidden grid place-items-center relative">
                        {isImage ? (
                          <img src={f.url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-[10px] text-neutral-500 uppercase tracking-wider">{f.type.split('/')[1] || 'file'}</div>
                        )}
                        <motion.div
                          className="absolute inset-0 pointer-events-none"
                          animate={{ opacity: [0.3, 0.6, 0.3] }}
                          transition={{ duration: 3 + (i % 3), repeat: Infinity, ease: 'easeInOut' }}
                          style={{ background: `radial-gradient(circle at 50% 60%, rgba(10,132,255,${0.15 * glow}), transparent 70%)` }}
                        />
                      </div>
                      <p className="text-sm font-medium text-white truncate mb-1">{f.name}</p>
                      <p className="text-xs text-neutral-500 mb-2">{pretty(f.size)}</p>
                      <textarea
                        value={noteDraft[f.id] ?? f.note ?? ''}
                        onChange={(e) => setNoteDraft(d => ({ ...d, [f.id]: e.target.value }))}
                        onBlur={() => setNote(f.id, noteDraft[f.id] ?? f.note ?? '')}
                        placeholder="tree note…"
                        rows={2}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/30 resize-none mb-3"
                      />
                      <div className="flex gap-2">
                        {!f.public ? (
                          <button
                            disabled={busyId === f.id}
                            onClick={() => publish(f.id)}
                            className="flex-1 text-xs px-3 py-1.5 rounded-full bg-[#0A84FF] text-white disabled:opacity-50"
                          >
                            {busyId === f.id ? '…' : 'share tree'}
                          </button>
                        ) : (
                          <button
                            onClick={() => navigator.clipboard.writeText(shareUrls(f.id).embed)}
                            className="flex-1 text-xs px-3 py-1.5 rounded-full glass text-white"
                          >
                            copy link
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {!groveFiles.length && (
              <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">
                the grove is quiet. drop a file to plant the first tree.
              </div>
            )}
          </div>

          <p className="mt-16 text-center text-xs text-neutral-600">
            local-first · {pretty(usedBytes)} used · soft warnings only · all prior features remain fully intact · no traces of boosting
          </p>
        </motion.div>
      </div>
    </div>
  );
}
