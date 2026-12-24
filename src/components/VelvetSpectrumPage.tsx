import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

function spectrumColor(i: number, total: number) {
  const hue = 200 + (i / Math.max(total, 1)) * 160;
  return `hsl(${hue % 360}, 65%, 60%)`;
}

export default function VelvetSpectrumPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('Velvet Spectrum');
  const [results, setResults] = useState<{name: string; embed: string; warn?: string; id: string; color: string}[]>([]);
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
      const color = spectrumColor(i, files.length);
      try {
        const res = await publishLocalFile(file, {
          caption: note || title,
          color,
          cardTitle: file.name,
        });
        if (res.ok && res.embed && res.id) {
          out.push({ name: file.name, embed: res.embed, warn: res.warn || undefined, id: res.id, color });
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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">velvet spectrum</p>
          <h1 className="text-5xl font-semibold tracking-tight">Soft spectrum for quiet drops.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Drop local files into a velvet spectrum. Each receives a gentle auto-accent from the living gradient. Quiet notes. Live Discord-style previews. Staggered Apple-style springs. Soft size warnings only — never hard limits.</p>
        </motion.div>

        <div className="flex justify-center mb-8">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared title"
            className="bg-white/5 rounded-2xl px-4 py-2 text-sm outline-none border border-white/10 focus:border-[#0A84FF]/40"
          />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          className="glass rounded-[2rem] p-16 text-center border-2 border-dashed border-white/10 cursor-pointer mb-10"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-xl">Drop files into the velvet spectrum</p>
          <p className="text-sm text-neutral-500 mt-2">click or drag · no hard limits · large drops may feel slow</p>
        </motion.div>

        <div className="space-y-3 mb-8">
          <AnimatePresence>
            {files.map((f, i) => {
              const color = spectrumColor(i, files.length);
              return (
                <motion.div
                  key={f.name + i + f.size}
                  initial={{ opacity: 0, y: 28, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 17, delay: i * 0.048 }}
                  className="glass rounded-2xl p-4 flex gap-4 items-start"
                >
                  <div className="flex-1">
                    <p className="font-medium truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                    <input
                      value={notes[i] || ''}
                      onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                      placeholder="quiet note for this file's embed"
                      className="mt-2 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#0A84FF]/40"
                    />
                  </div>
                  <div className="w-4 h-4 rounded-full mt-1" style={{ background: color }} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'settling velvet shares…' : 'publish all with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-6">
            {results.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.055, type: 'spring', stiffness: 130, damping: 18 }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                  <p className="text-sm font-medium">{r.name}</p>
                </div>
                {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline">{r.embed}</a>
                <button
                  onClick={() => navigator.clipboard.writeText(r.embed)}
                  className="mt-2 text-xs text-neutral-400 hover:text-white"
                >copy link</button>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('')} className="mt-12 text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
