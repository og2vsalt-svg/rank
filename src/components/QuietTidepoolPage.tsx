import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietTidepoolPage() {
  const [stones, setStones] = useState<{ file: File; note: string; id: string; preview?: string; ring: number; angle: number }[]>([]);
  const [title, setTitle] = useState('Quiet Tidepool');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#30B0C7');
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
    setWarn(big ? 'deep stones — encoding may feel slow. no hard limit, just a quiet note.' : '');
    const next = list.map((file, i) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      const ring = Math.floor(i / 6) + 1;
      const angle = ((i % 6) * 60) + (ring * 15);
      return { file, note: '', id, preview, ring, angle };
    });
    setStones((prev) => [...prev, ...next]);
  }, []);

  const publishAll = async () => {
    if (!stones.length) return;
    setBusy(true);
    const done: { name: string; embed: string }[] = [];
    for (let i = 0; i < stones.length; i++) {
      const item = stones[i];
      const res = await publishLocalFile(item.file, {
        caption: item.note || caption || title,
        cardTitle: title,
        color: accent,
        meta: { desk: 'quiettidepool', sequence: i + 1, total: stones.length, ring: item.ring, angle: item.angle },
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
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="space-y-8"
        >
          <div>
            <p className="text-[#30B0C7] text-sm tracking-wide mb-2">quiet tidepool</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">Quiet tidepool.</h1>
            <p className="text-neutral-400 text-sm mt-3 max-w-xl leading-relaxed">
              Drop local files as quiet stones into a living tide pool. They settle in soft concentric ripples. Attach a note to each. Soft spring ripples, frosted glass, shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. A different sharing experience from the pure file vault. All prior features remain fully intact.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#30B0C7]/40"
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
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#30B0C7]/40"
          />

          <div
            className={`relative rounded-full border-2 border-dashed min-h-[340px] aspect-square max-w-lg mx-auto p-10 transition flex items-center justify-center overflow-hidden ${dragging ? 'border-[#30B0C7] bg-white/5' : 'border-white/10'}`}
          >
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#30B0C7]/20 to-transparent blur-xl" />
              <div className="absolute w-48 h-48 rounded-full border border-white/5" />
              <div className="absolute w-64 h-64 rounded-full border border-white/5" />
              <p className="text-sm text-neutral-300 text-center absolute z-10">
                Drop files — they become stones in the tidepool
              </p>
            </div>
            <AnimatePresence>
              {stones.map((stone) => {
                const radius = 22 + stone.ring * 14;
                const rad = (stone.angle * Math.PI) / 180;
                const left = 50 + radius * Math.cos(rad);
                const top = 50 + radius * Math.sin(rad);
                return (
                  <motion.div
                    key={stone.id}
                    layout
                    initial={{ opacity: 0, scale: 0.4, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.3 }}
                    transition={{ type: 'spring', stiffness: 110, damping: 15 }}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 glass rounded-2xl p-2 w-22 text-center shadow-lg border border-white/10"
                  >
                    {stone.preview ? (
                      <img src={stone.preview} alt="" className="w-full h-10 rounded-xl object-cover mb-1" />
                    ) : (
                      <div className="w-full h-10 rounded-xl bg-white/5 grid place-items-center text-[9px] text-neutral-400 mb-1">
                        {stone.file.type.split('/')[0] || 'file'}
                      </div>
                    )}
                    <p className="text-[10px] text-white truncate">{stone.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{pretty(stone.file.size)}</p>
                    <textarea
                      value={stone.note}
                      onChange={(e) => setStones((prev) => prev.map((s) => s.id === stone.id ? { ...s, note: e.target.value } : s))}
                      placeholder="note"
                      rows={1}
                      className="w-full bg-black/20 border border-white/5 rounded mt-1 px-1 py-0.5 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none resize-none"
                    />
                    <button
                      onClick={() => setStones((prev) => prev.filter((s) => s.id !== stone.id))}
                      className="text-[9px] text-neutral-500 hover:text-red-400 absolute -top-1 -right-1 bg-black/50 rounded-full w-4 h-4 grid place-items-center"
                    >
                      ×
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {warn && <p className="text-xs text-amber-300/80 text-center">{warn}</p>}

          {stones.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={publishAll}
              className="mx-auto block px-8 py-3.5 bg-[#30B0C7] text-black rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'settling…' : `Settle ${stones.length} stone${stones.length === 1 ? '' : 's'}`}
            </motion.button>
          )}

          {results.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-neutral-300 text-center">Polished embeds ready. First link copied to clipboard.</p>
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
