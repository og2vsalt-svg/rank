import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLumenOrchardPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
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
    <div className="min-h-screen bg-[#050506] text-white pt-20 px-6 pb-20 mesh">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="text-center mb-14"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">quiet lumen orchard</p>
          <h1 className="text-5xl font-semibold tracking-tight">Grow a living orchard.</h1>
          <p className="text-neutral-400 mt-5 max-w-2xl mx-auto leading-relaxed">
            Drop local files as quiet frosted trees in a living orchard. They rise with staggered Apple-style springs on glass. Shared title, per-tree quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared orchard title"
            className="glass rounded-full px-6 py-3.5 text-sm outline-none border border-white/10 focus:border-[#0A84FF]/50 w-full max-w-xs"
          />
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="glass rounded-[2.8rem] p-24 text-center border-2 border-dashed border-white/15 cursor-pointer mb-14 relative overflow-hidden"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <div className="absolute inset-0 opacity-25 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 70%, ${color}44, transparent 65%)` }} />
          <p className="text-2xl relative font-medium">Drop files into the orchard</p>
          <p className="text-sm text-neutral-500 mt-3 relative">click or drag · no hard limits · soft warnings for large drops</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7 mb-12">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i + f.size}
                initial={{ opacity: 0, y: 50, scale: 0.9, rotate: -2 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * 0.07 }}
                className="glass rounded-[2rem] p-7 relative overflow-hidden"
                style={{ borderColor: `${color}18` }}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-20 rounded-b-full" style={{ background: color, opacity: 0.7 }} />
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-8 h-1.5 rounded-full" style={{ background: color }} />
                <p className="font-medium truncate pr-4 mt-4">{f.name}</p>
                <p className="text-xs text-neutral-500 mt-1.5">{(f.size / (1024 * 1024)).toFixed(1)} MB</p>
                <input
                  value={notes[i] || ''}
                  onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                  placeholder="quiet note for this tree"
                  className="mt-5 w-full bg-white/5 rounded-2xl px-4 py-3 text-sm outline-none border border-transparent focus:border-[#0A84FF]/40"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full max-w-md mx-auto block py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-60 transition"
          >
            {busy ? 'growing shares…' : 'publish orchard with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-5 mt-10 max-w-2xl mx-auto">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, type: 'spring' }}
                className="glass rounded-3xl p-6"
              >
                <p className="text-sm font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-300/90 mt-1.5">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline mt-2 block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-20 text-sm text-neutral-500 hover:text-white block mx-auto">← home</button>
      </div>
    </div>
  );
}
