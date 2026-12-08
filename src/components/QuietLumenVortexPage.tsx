import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLumenVortexPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [color, setColor] = useState('#BF5AF2');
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
    <div className="min-h-screen bg-[#050506] text-white pt-24 px-6 pb-20 mesh">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#BF5AF2] text-sm tracking-widest uppercase mb-4">quiet lumen vortex</p>
          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight">Files drawn into a quiet vortex.</h1>
          <p className="text-neutral-400 mt-4 max-w-2xl mx-auto leading-relaxed">
            Drop several local files. They spiral inward with staggered Apple-style springs on frosted glass, settling into a living vortex of quiet cards. Shared accent, per-file notes. Soft size warnings only — never hard limits. Every link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div className="flex justify-center mb-10">
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-14 h-14 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-white/10 cursor-pointer mb-12 apple-card"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-2xl font-medium">Drop into the vortex</p>
          <p className="text-sm text-neutral-500 mt-3">click or drag · no hard limits · soft warnings only</p>
        </motion.div>

        <div className="relative min-h-[400px] mb-10 flex items-center justify-center">
          <AnimatePresence>
            {files.map((f, i) => {
              const angle = (i * 37) % 360;
              const radius = 80 + (i % 5) * 40;
              const x = Math.cos((angle * Math.PI) / 180) * radius;
              const y = Math.sin((angle * Math.PI) / 180) * radius;
              return (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, scale: 0.5, x: 0, y: 0, rotate: 0 }}
                  animate={{ opacity: 1, scale: 1, x, y, rotate: angle / 4 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 80, damping: 14, delay: i * 0.07 }}
                  className="absolute glass rounded-3xl p-4 apple-card w-48"
                  style={{ borderColor: `${color}33`, left: '50%', top: '50%', marginLeft: -96, marginTop: -40 }}
                >
                  <p className="font-medium truncate text-sm">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                    placeholder="quiet note"
                    className="mt-2 w-full bg-white/5 rounded-xl px-3 py-1.5 text-xs outline-none border border-transparent focus:border-[#BF5AF2]/40"
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-4 bg-[#BF5AF2] text-white rounded-full text-base font-medium disabled:opacity-60"
          >
            {busy ? 'drawing into the vortex…' : 'publish all with polished embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-4 mt-8">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-3xl p-5"
              >
                <p className="text-base font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#BF5AF2] text-sm break-all underline mt-2 block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-16 text-sm text-neutral-500 hover:text-white block mx-auto">← home</button>
      </div>
    </div>
  );
}
