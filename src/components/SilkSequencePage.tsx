import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function SilkSequencePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [color, setColor] = useState('#0A84FF');
  const [results, setResults] = useState<{name: string; embed: string; warn?: string}[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    setNotes(prev => [...prev, ...arr.map(() => '')]);
  }, []);

  const publishSequence = async () => {
    if (!files.length) return;
    setBusy(true);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || `silk ${i + 1}`;
      try {
        const res = await publishLocalFile(file, {
          caption: note,
          color,
          cardTitle: `${file.name} · silk ${i + 1}`,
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
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-20 px-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 19 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">silk sequence</p>
          <h1 className="text-5xl font-semibold tracking-tight">Smooth ordered drops.</h1>
          <p className="text-neutral-400 mt-4 max-w-2xl mx-auto">
            Drop local files in a smooth silk sequence. Soft size warnings only — never hard limits.
            Every resulting link ships with a polished Discord embed. Human-crafted with Apple-style spring motions on frosted glass.
          </p>
        </motion.div>

        <div className="flex justify-center mb-8">
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.008 }}
          transition={{ type: 'spring', stiffness: 280 }}
          className="glass rounded-[2rem] p-16 text-center border-2 border-dashed border-white/10 cursor-pointer mb-10"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-xl">Drop files in silk order</p>
          <p className="text-sm text-neutral-500 mt-2">click or drag · sequence preserved · no hard limits</p>
        </motion.div>

        <div className="space-y-4 mb-10">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i + f.size}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 150, damping: 21, delay: i * 0.025 }}
                className="glass rounded-2xl p-5 flex gap-4 items-center"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium" style={{ background: color + '22', color }}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                    placeholder={`silk note ${i + 1}`}
                    className="mt-2 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#0A84FF]/40"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishSequence}
            disabled={busy}
            className="w-full py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'weaving shares…' : 'publish silk sequence with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-8">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="glass rounded-2xl p-4"
              >
                <p className="text-sm font-medium">{i + 1}. {r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline mt-1 inline-block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-16 text-sm text-neutral-500 hover:text-white transition-colors">← home</button>
      </div>
    </div>
  );
}
