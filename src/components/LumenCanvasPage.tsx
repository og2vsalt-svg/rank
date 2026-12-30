import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function LumenCanvasPage() {
  const [drops, setDrops] = useState<Array<{ id: string; name: string; note: string; size: number; embed?: string; x: number; y: number }>>([]);
  const [caption, setCaption] = useState('lumen canvas');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setBusy(true);
    if (list.some(f => f.size > 40 * 1024 * 1024)) setWarn('large drop. may feel slow. no hard limits.');
    for (const file of list) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const x = Math.random() * 60 - 30;
      const y = Math.random() * 40 - 20;
      setDrops(prev => [{ id, name: file.name, note: '', size: file.size, x, y }, ...prev].slice(0, 12));
      try {
        const res = await publishLocalFile(file, { caption, color: accent, meta: { desk: 'lumen-canvas' } });
        if (res.ok && res.embed) {
          setDrops(prev => prev.map(d => d.id === id ? { ...d, embed: res.embed } : d));
        }
      } catch {}
    }
    setBusy(false);
  }, [caption, accent]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-16 px-4 max-w-5xl mx-auto relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }} className="text-center mb-10 relative z-10">
          <p className="text-xs tracking-widest text-[#5AC8FA] uppercase">lumen canvas</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-2">floating drops</h1>
          <p className="mt-3 text-neutral-400">Drop local files onto a quiet canvas. Soft floating cards, living accent, Apple spring lifts. Soft size warnings only. Discord embeds on every link.</p>
        </motion.div>

        <div className="flex gap-3 justify-center mb-6 relative z-10">
          <input value={caption} onChange={e => setCaption(e.target.value)} className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm" placeholder="caption" />
          <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-10 h-10 rounded-full" />
        </div>

        <div
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); e.dataTransfer.files && onDrop(e.dataTransfer.files); }}
          onClick={() => fileRef.current?.click()}
          className="glass rounded-3xl p-16 text-center cursor-pointer border border-white/10 hover:border-white/20 mb-10 relative z-10 min-h-[280px] flex items-center justify-center"
        >
          <input ref={fileRef} type="file" multiple hidden onChange={e => e.target.files && onDrop(e.target.files)} />
          <p className="text-lg">drop on the canvas</p>
          {warn && <p className="text-xs text-amber-400 mt-2 absolute bottom-6">{warn}</p>}
          {busy && <p className="text-xs text-[#5AC8FA] mt-1 absolute bottom-10">settling…</p>}
        </div>

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <AnimatePresence>
            {drops.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, scale: 0.8, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: d.y, x: d.x }}
                transition={{ type: 'spring', stiffness: 140, damping: 14, delay: i * 0.04 }}
                className="absolute glass rounded-2xl p-4 w-36 text-center pointer-events-auto"
                style={{ left: '50%', top: '40%', marginLeft: -72 }}
              >
                <div className="w-2 h-2 rounded-full mx-auto mb-2" style={{ background: accent }} />
                <p className="text-xs truncate">{d.name}</p>
                {d.embed && <button onClick={() => navigator.clipboard.writeText(d.embed!)} className="text-[10px] text-[#5AC8FA] mt-2">copy</button>}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <p className="text-center text-xs text-neutral-600 mt-10 relative z-10">human-crafted · apple style</p>
      </div>
    </div>
  );
}
