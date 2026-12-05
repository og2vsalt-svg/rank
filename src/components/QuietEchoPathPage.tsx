import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietEchoPathPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('Quiet Echo Path');
  const [color, setColor] = useState('#0A84FF');
  const [results, setResults] = useState<{name: string; embed: string; warn?: string}[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    setNotes(prev => [...prev, ...arr.map(() => '')]);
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
          caption: `${title} · ${note}`.trim(),
          color,
          cardTitle: `${i + 1}. ${file.name}`,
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
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">quiet echo path</p>
          <h1 className="text-5xl font-semibold tracking-tight">Echo into place.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Drop local files into a living sequential echo path. Each arrives with a soft delayed spring, carrying its quiet note. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.</p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared title"
            className="glass rounded-full px-5 py-3 text-sm outline-none border border-white/10 focus:border-[#0A84FF]/40 max-w-xs"
          />
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20 self-center" />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          className="glass rounded-[2rem] p-16 text-center border-2 border-dashed border-white/10 cursor-pointer mb-10"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-xl">Drop files into the path</p>
          <p className="text-sm text-neutral-500 mt-2">click or drag · no hard limits · soft size warnings only</p>
        </motion.div>

        <div className="space-y-4 mb-8 relative">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, x: -40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.07 }}
                className="glass rounded-2xl p-5 flex gap-4 items-start relative"
                style={{ marginLeft: `${i * 8}px` }}
              >
                <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full" style={{ background: color }} />
                <div className="flex-1">
                  <p className="font-medium truncate">{i + 1}. {f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                    placeholder="quiet note that echoes in the embed"
                    className="mt-2 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#0A84FF]/40"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'echoing shares…' : 'publish the path with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-6">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl p-4"
              >
                <p className="text-sm font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline mt-1 inline-block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-12 text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
