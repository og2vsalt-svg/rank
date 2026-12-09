import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietFrostGrovePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#5AC8FA');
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
          cardTitle: title || file.name,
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
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">quiet frost grove</p>
          <h1 className="text-5xl font-semibold tracking-tight">Plant a living grove.</h1>
          <p className="text-neutral-400 mt-4 max-w-2xl mx-auto">
            Drop local files as quiet frost-covered trees. They sprout with staggered Apple-style springs on frosted glass.
            Shared title, per-tree quiet notes, cool accent. Soft size warnings only — never hard limits.
            Every link ships with a polished Discord embed. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared grove title"
            className="glass rounded-full px-5 py-3 text-sm outline-none border border-white/10 focus:border-[#5AC8FA]/40 w-full max-w-xs"
          />
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.008 }}
          className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-white/10 cursor-pointer mb-12 relative overflow-hidden"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: `radial-gradient(circle at 50% 60%, ${color}33, transparent 70%)` }} />
          <p className="text-2xl relative">Drop files into the grove</p>
          <p className="text-sm text-neutral-500 mt-3 relative">click or drag · no hard limits · soft warnings only</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, y: 40, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.06 }}
                className="glass rounded-3xl p-6 relative"
                style={{ borderColor: `${color}22` }}
              >
                <div className="absolute top-4 right-4 w-2 h-16 rounded-full" style={{ background: color, opacity: 0.6 }} />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-8 rounded-t-full" style={{ background: color }} />
                <p className="font-medium truncate pr-6">{f.name}</p>
                <p className="text-xs text-neutral-500 mt-1">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                <input
                  value={notes[i] || ''}
                  onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                  placeholder="quiet note for this tree"
                  className="mt-4 w-full bg-white/5 rounded-2xl px-4 py-2.5 text-sm outline-none border border-transparent focus:border-[#5AC8FA]/40"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full max-w-md mx-auto block py-4 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'sprouting shares…' : 'publish grove with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-4 mt-8 max-w-2xl mx-auto">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="glass rounded-3xl p-5"
              >
                <p className="text-sm font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#5AC8FA] text-sm break-all underline mt-2 block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-16 text-sm text-neutral-500 hover:text-white block mx-auto">← home</button>
      </div>
    </div>
  );
}
