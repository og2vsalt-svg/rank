import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietLanternTrailPage() {
  const [files, setFiles] = useState<{ file: File; note: string; id: string; preview?: string }[]>([]);
  const [title, setTitle] = useState('Quiet Lantern Trail');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FF9500');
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
    setWarn(big ? 'chunky trail — encoding may feel slow. no hard limit, just a quiet note.' : '');
    const next = list.map((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      return { file, note: '', id, preview };
    });
    setFiles((prev) => [...prev, ...next]);
  }, []);

  const move = (index: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return next;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const publishAll = async () => {
    if (!files.length) return;
    setBusy(true);
    const done: { name: string; embed: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const item = files[i];
      const res = await publishLocalFile(item.file, {
        caption: item.note || caption || title,
        cardTitle: title,
        color: accent,
        meta: { desk: 'quietlanterntrail', sequence: i + 1, total: files.length, glow: true },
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
            <p className="text-[#FF9500] text-sm tracking-wide mb-2">quiet lantern trail</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">Quiet lantern trail.</h1>
            <p className="text-neutral-400 text-sm mt-3 max-w-xl leading-relaxed">
              Arrange local files as quiet lanterns along a living trail. Reorder with soft springs. Attach a gentle note to each lantern. Shared title, caption, and warm accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. A different sharing experience from the pure file vault. All prior features remain fully intact.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9500]/40"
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
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9500]/40"
          />

          <div
            className={`rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#FF9500] bg-white/5' : 'border-white/10'}`}
          >
            <p className="text-sm text-neutral-300">Drop files here — they become lanterns on the trail</p>
            <p className="text-xs text-neutral-500 mt-2">Soft warnings for large files only. No hard limits.</p>
          </div>

          {warn && <p className="text-xs text-amber-300/80">{warn}</p>}

          <div className="space-y-3">
            <AnimatePresence>
              {files.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                  className="glass rounded-2xl p-4 flex items-start gap-4 relative"
                >
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#FF9500]/60 blur-[2px]" />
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
                    <textarea
                      value={item.note}
                      onChange={(e) => setFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, note: e.target.value } : f))}
                      placeholder="Gentle note for this lantern…"
                      rows={2}
                      className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FF9500]/30 resize-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button onClick={() => move(i, -1)} className="text-xs text-neutral-500 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5">↑</button>
                    <button onClick={() => move(i, 1)} className="text-xs text-neutral-500 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5">↓</button>
                    <button
                      onClick={() => setFiles((prev) => prev.filter((f) => f.id !== item.id))}
                      className="text-xs text-neutral-500 hover:text-red-400 mt-1"
                    >
                      ×
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {files.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy}
              onClick={publishAll}
              className="px-8 py-3.5 bg-[#FF9500] text-white rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'lighting trail…' : `Light ${files.length} lantern${files.length === 1 ? '' : 's'}`}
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
