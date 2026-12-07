import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietLunarPage() {
  const [moons, setMoons] = useState<{ file: File; note: string; id: string; preview?: string; orbit: number; phase: number }[]>([]);
  const [title, setTitle] = useState('Quiet Lunar');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#C7C7CC');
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
    setWarn(big ? 'distant moons — encoding may feel slow. no hard limit, just a quiet note.' : '');
    const next = list.map((file, i) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      const orbit = (i % 4) + 1;
      const phase = (i * 37) % 360;
      return { file, note: '', id, preview, orbit, phase };
    });
    setMoons((prev) => [...prev, ...next]);
  }, []);

  const publishAll = async () => {
    if (!moons.length) return;
    setBusy(true);
    const done: { name: string; embed: string }[] = [];
    for (let i = 0; i < moons.length; i++) {
      const item = moons[i];
      const res = await publishLocalFile(item.file, {
        caption: item.note || caption || title,
        cardTitle: title,
        color: accent,
        meta: { desk: 'quietlunar', sequence: i + 1, total: moons.length, orbit: item.orbit, phase: item.phase },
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
            <p className="text-[#C7C7CC] text-sm tracking-wide mb-2">quiet lunar</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">Quiet lunar.</h1>
            <p className="text-neutral-400 text-sm mt-3 max-w-xl leading-relaxed">
              Drop local files as quiet moons orbiting a soft central glow. Each settles into its own orbit and phase. Attach a note to each. Soft spring orbits, frosted glass, shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. A different sharing experience from the pure file vault. All prior features remain fully intact.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#C7C7CC]/40"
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
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#C7C7CC]/40"
          />

          <div
            className={`relative rounded-full border-2 border-dashed min-h-[380px] aspect-square max-w-lg mx-auto p-10 transition flex items-center justify-center overflow-hidden ${dragging ? 'border-[#C7C7CC] bg-white/5' : 'border-white/10'}`}
          >
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-white/30 to-transparent blur-md" />
              <div className="absolute w-40 h-40 rounded-full border border-white/10" />
              <div className="absolute w-56 h-56 rounded-full border border-white/5" />
              <div className="absolute w-72 h-72 rounded-full border border-white/5" />
              <p className="text-sm text-neutral-300 text-center absolute z-10">
                Drop files — they become moons in quiet orbit
              </p>
            </div>
            <AnimatePresence>
              {moons.map((moon) => {
                const radius = 18 + moon.orbit * 12;
                const rad = (moon.phase * Math.PI) / 180;
                const left = 50 + radius * Math.cos(rad);
                const top = 50 + radius * Math.sin(rad);
                return (
                  <motion.div
                    key={moon.id}
                    layout
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.2 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 16 }}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 glass rounded-full p-2 w-20 text-center shadow-lg border border-white/10"
                  >
                    {moon.preview ? (
                      <img src={moon.preview} alt="" className="w-full h-10 rounded-full object-cover mb-1" />
                    ) : (
                      <div className="w-full h-10 rounded-full bg-white/5 grid place-items-center text-[9px] text-neutral-400 mb-1">
                        {moon.file.type.split('/')[0] || 'file'}
                      </div>
                    )}
                    <p className="text-[9px] text-white truncate">{moon.file.name}</p>
                    <p className="text-[8px] text-neutral-500">{pretty(moon.file.size)}</p>
                    <textarea
                      value={moon.note}
                      onChange={(e) => setMoons((prev) => prev.map((s) => s.id === moon.id ? { ...s, note: e.target.value } : s))}
                      placeholder="note"
                      rows={1}
                      className="w-full bg-black/20 border border-white/5 rounded mt-1 px-1 py-0.5 text-[8px] text-white placeholder:text-neutral-600 focus:outline-none resize-none"
                    />
                    <button
                      onClick={() => setMoons((prev) => prev.filter((s) => s.id !== moon.id))}
                      className="text-[8px] text-neutral-500 hover:text-red-400 absolute -top-1 -right-1 bg-black/50 rounded-full w-4 h-4 grid place-items-center"
                    >
                      ×
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {warn && <p className="text-xs text-amber-300/80 text-center">{warn}</p>}

          {moons.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={publishAll}
              className="mx-auto block px-8 py-3.5 bg-[#C7C7CC] text-black rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'orbiting…' : `Orbit ${moons.length} moon${moons.length === 1 ? '' : 's'}`}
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
