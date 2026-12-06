import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

type CanvasItem = {
  id: string;
  file: File;
  note: string;
  thumb?: string;
  published?: { embed: string; warn?: string | null };
  busy?: boolean;
  error?: string;
};

export default function LumenCanvasPage() {
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [globalWarn, setGlobalWarn] = useState('');

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    const big = [...list].some((f) => f.size > 40 * 1024 * 1024);
    setGlobalWarn(big ? 'chunky drop — may feel slow while settling on the canvas. no hard limit.' : '');
    const next: CanvasItem[] = [...list].map((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      return { id, file, note: '', thumb };
    });
    setItems((prev) => [...next, ...prev]);
  }, []);

  const publish = async (item: CanvasItem) => {
    setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, busy: true, error: undefined } : i));
    const res = await publishLocalFile(item.file, {
      caption: item.note || undefined,
      cardTitle: item.file.name,
      color: '#64D2FF',
    });
    setItems((prev) => prev.map((i) => {
      if (i.id !== item.id) return i;
      if (!res.ok) return { ...i, busy: false, error: res.error || 'could not publish' };
      return {
        ...i,
        busy: false,
        published: { embed: res.embed || shareUrls(res.id || '').embed, warn: res.warn },
      };
    }));
  };

  const copy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); } catch {}
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        >
          <p className="text-[#64D2FF] text-sm tracking-wide mb-2">lumen canvas</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">A living canvas for your drops.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">
            Drop local files onto the canvas. They settle with staggered Apple-style springs. Attach a quiet note to each.
            Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed.
            Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
          </p>

          <div
            className={`mb-8 rounded-3xl border-2 border-dashed p-16 text-center transition ${dragging ? 'border-[#64D2FF] bg-white/5' : 'border-white/10'}`}
          >
            <p className="text-sm text-neutral-300">Drop files onto the canvas</p>
            <p className="text-xs text-neutral-500 mt-2">Large files may feel slow. Nothing is blocked.</p>
          </div>

          {globalWarn && <p className="text-xs text-amber-300/80 mb-4">{globalWarn}</p>}

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            <AnimatePresence>
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 160, damping: 20 }}
                  className="glass rounded-2xl p-4 break-inside-avoid mb-4"
                >
                  {item.thumb && (
                    <img src={item.thumb} alt="" className="w-full rounded-xl mb-3 object-cover max-h-48" />
                  )}
                  <p className="text-sm font-medium text-white truncate">{item.file.name}</p>
                  <p className="text-xs text-neutral-500 mb-2">{pretty(item.file.size)}</p>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((prev) => prev.map((x) => x.id === item.id ? { ...x, note: e.target.value } : x))}
                    placeholder="quiet note"
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#64D2FF]/40 mb-3"
                  />
                  {item.error && <p className="text-xs text-red-400 mb-2">{item.error}</p>}
                  {item.published ? (
                    <div className="flex items-center gap-2">
                      <code className="text-[10px] text-neutral-300 truncate flex-1">{item.published.embed}</code>
                      <button onClick={() => copy(item.published!.embed)} className="text-xs px-3 py-1 rounded-full bg-[#64D2FF] text-black">copy</button>
                    </div>
                  ) : (
                    <button
                      disabled={item.busy}
                      onClick={() => publish(item)}
                      className="text-xs px-4 py-2 rounded-full bg-[#64D2FF] text-black disabled:opacity-50"
                    >
                      {item.busy ? '…' : 'publish'}
                    </button>
                  )}
                  {item.published?.warn && <p className="text-[11px] text-amber-300/70 mt-1">{item.published.warn}</p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {!items.length && (
            <div className="text-center py-16 text-neutral-500 text-sm">
              the canvas is quiet. drop a file to begin.
            </div>
          )}

          <p className="mt-12 text-center text-xs text-neutral-600">soft warnings only · Discord embeds on every link · all prior features stay</p>
        </motion.div>
      </div>
    </div>
  );
}
