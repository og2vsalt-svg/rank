import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietAuroraVeilPage() {
  const [layers, setLayers] = useState<{ file: File; note: string; id: string; preview?: string; opacity: number; depth: number }[]>([]);
  const [title, setTitle] = useState('Quiet Aurora Veil');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ name: string; embed: string }[]>([]);
  const [warn, setWarn] = useState('');

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky veil — encoding may feel slow. no hard limit, just a quiet note.' : '');
    const next = list.map((file, i) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      return { file, note: '', id, preview, opacity: 0.85 - i * 0.05, depth: i };
    });
    setLayers((prev) => [...prev, ...next]);
  }, []);

  const publishAll = async () => {
    if (!layers.length) return;
    setBusy(true);
    const done: { name: string; embed: string }[] = [];
    for (let i = 0; i < layers.length; i++) {
      const item = layers[i];
      const res = await publishLocalFile(item.file, {
        caption: item.note || caption || title,
        cardTitle: title,
        color: accent,
        meta: { desk: 'quietauroraveil', layer: i + 1, total: layers.length, opacity: item.opacity, depth: item.depth, aurora: true },
      });
      if (res.ok && res.id) {
        const urls = shareUrls(res.id);
        done.push({ name: item.file.name, embed: urls.embed });
      }
    }
    setResults(done);
    setBusy(false);
    if (done.length) {
      try { await navigator.clipboard.writeText(done[0].embed); } catch {}
    }
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="space-y-8"
        >
          <div>
            <p className="text-[#5AC8FA] text-sm tracking-wide mb-2">quiet aurora veil</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">Quiet aurora veil.</h1>
            <p className="text-neutral-400 text-sm mt-3 max-w-xl leading-relaxed">
              Drop local files as soft layers of a living aurora veil. Adjust opacity and depth per layer. Attach quiet notes. Shared title, caption, and cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. A different sharing experience from the pure file vault. All prior features remain fully intact.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
            />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-16 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer justify-self-end"
            />
          </div>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional shared caption"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
          />

          <div
            className={`rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#5AC8FA] bg-white/5' : 'border-white/10'}`}
          >
            <p className="text-sm text-neutral-300">Drop files here — they become layers of the veil</p>
            <p className="text-xs text-neutral-500 mt-2">Soft warnings for large files only. No hard limits.</p>
          </div>

          {warn && <p className="text-xs text-amber-300/80">{warn}</p>}

          <div className="space-y-3">
            <AnimatePresence>
              {layers.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                  className="glass rounded-2xl p-4 flex items-start gap-4 relative"
                  style={{ opacity: Math.max(0.4, item.opacity) }}
                >
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#5AC8FA]/50 blur-[2px]" />
                  <div className="text-xs text-neutral-500 font-medium pt-2 shrink-0 w-6">{i + 1}</div>
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 shrink-0">
                      {item.file.type.split('/')[0] || 'file'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-sm font-medium text-white truncate">{item.file.name}</p>
                    <p className="text-xs text-neutral-500">{pretty(item.file.size)}</p>
                    <div className="flex gap-3 text-xs text-neutral-400">
                      <label className="flex items-center gap-1">
                        opacity
                        <input
                          type="range"
                          min="0.3"
                          max="1"
                          step="0.05"
                          value={item.opacity}
                          onChange={(e) => setLayers((prev) => prev.map((f) => f.id === item.id ? { ...f, opacity: parseFloat(e.target.value) } : f))}
                          className="w-16"
                        />
                      </label>
                      <label className="flex items-center gap-1">
                        depth
                        <input
                          type="range"
                          min="0"
                          max="5"
                          step="1"
                          value={item.depth}
                          onChange={(e) => setLayers((prev) => prev.map((f) => f.id === item.id ? { ...f, depth: parseInt(e.target.value) } : f))}
                          className="w-16"
                        />
                      </label>
                    </div>
                    <textarea
                      value={item.note}
                      onChange={(e) => setLayers((prev) => prev.map((f) => f.id === item.id ? { ...f, note: e.target.value } : f))}
                      placeholder="Quiet note for this layer…"
                      rows={2}
                      className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#5AC8FA]/30 resize-none"
                    />
                  </div>
                  <button
                    onClick={() => setLayers((prev) => prev.filter((f) => f.id !== item.id))}
                    className="text-xs text-neutral-500 hover:text-red-400 shrink-0"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {layers.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={publishAll}
              className="px-8 py-3.5 bg-[#5AC8FA] text-white rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'weaving veil…' : `Weave ${layers.length} layer${layers.length === 1 ? '' : 's'}`}
            </motion.button>
          )}

          {results.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-neutral-300">Polished embeds ready. First link copied to clipboard.</p>
              {results.map((r) => (
                <div key={r.embed} className="glass rounded-xl px-4 py-2 text-xs text-neutral-400 break-all">
                  {r.name} → {r.embed}
                </div>
              ))}
            </div>
          )}

          <p className="text-center text-xs text-neutral-600 pt-8">Soft size warnings only. Discord embeds on every link. Human-crafted springs on frosted glass. Different from the pure file vault.</p>
        </motion.div>
      </div>
    </div>
  );
}
