import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenGalaxyPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [color, setColor] = useState('#0A84FF');
  const [results, setResults] = useState<{name: string; embed: string; warn?: string}[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...arr, ...prev]);
    setNotes(prev => [...arr.map(() => ''), ...prev]);
  }, []);

  const publishAll = async () => {
    if (!files.length) return;
    setBusy(true);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || '';
      try {
        const res = await publishLocalFile(file, {
          caption: note,
          color,
          cardTitle: file.name,
        });
        if (res.ok && res.embed) {
          out.push({ name: file.name, embed: res.embed, warn: res.warn || undefined });
        }
      } catch {}
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-20 px-6 pb-20 overflow-hidden">
      <div className="max-w-5xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">lumen galaxy</p>
          <h1 className="text-5xl font-semibold tracking-tight">Files settle into orbit.</h1>
          <p className="text-neutral-400 mt-3 max-w-2xl mx-auto">Local drops drift into a quiet living constellation. Shared accent, per-item notes, staggered Apple springs. Soft size warnings only. Every link ships with a polished Discord embed.</p>
        </motion.div>

        <div className="flex justify-center mb-10">
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.004 }}
          className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-white/10 cursor-pointer mb-12 relative"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
            <div className="w-48 h-48 rounded-full border border-white/10 animate-spin" style={{ animationDuration: '24s' }} />
            <div className="absolute w-32 h-32 rounded-full border border-white/5 animate-spin" style={{ animationDuration: '18s', animationDirection: 'reverse' }} />
          </div>
          <p className="text-xl relative z-10">Drop files into the core</p>
          <p className="text-sm text-neutral-500 mt-2 relative z-10">click or drag · no hard limits</p>
        </motion.div>

        <div className="relative h-[420px] mb-10">
          <AnimatePresence>
            {files.map((f, i) => {
              const angle = (i / Math.max(files.length, 1)) * Math.PI * 2;
              const radius = 140 + (i % 3) * 30;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              return (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, scale: 0.6, x: 0, y: 0 }}
                  animate={{ opacity: 1, scale: 1, x, y }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.06 }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 glass rounded-2xl p-4 w-56 shadow-lg"
                  style={{ originX: 0.5, originY: 0.5 }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate text-sm">{f.name}</p>
                      <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                      <input
                        value={notes[i] || ''}
                        onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                        placeholder="note for the embed"
                        className="mt-2 w-full bg-white/5 rounded-lg px-2 py-1.5 text-xs outline-none border border-transparent focus:border-[#0A84FF]/40"
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full max-w-md mx-auto block py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'settling into orbit…' : 'publish constellation with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-8 max-w-2xl mx-auto">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: i * 0.05 }}
                className="glass rounded-2xl p-4"
              >
                <p className="text-sm font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline mt-1 inline-block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-16 text-sm text-neutral-500 hover:text-white block mx-auto">← home</button>
      </div>
    </div>
  );
}
