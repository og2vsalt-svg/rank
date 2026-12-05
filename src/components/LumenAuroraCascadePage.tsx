import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenAuroraCascadePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('aurora cascade');
  const [accent, setAccent] = useState('#5AC8FA');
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
          caption: note || title,
          color: accent,
          cardTitle: `${title} · ${file.name}`,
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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">lumen aurora cascade</p>
          <h1 className="text-5xl font-semibold tracking-tight">Cascade under aurora.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Drop local files into a living sequential cascade. Each settles with a soft delayed spring and shifting aurora glow. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.</p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared title"
            className="glass rounded-full px-5 py-2.5 text-sm outline-none border border-white/10 focus:border-[#5AC8FA]/50 bg-transparent"
          />
          <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.004 }}
          className="glass rounded-[2rem] p-16 text-center border-2 border-dashed border-white/10 cursor-pointer mb-10 relative overflow-hidden"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 0%, ${accent}44, transparent 70%)` }} />
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-xl relative">Drop into the cascade</p>
          <p className="text-sm text-neutral-500 mt-2 relative">click or drag · no hard limits</p>
        </motion.div>

        <div className="space-y-4 mb-8">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i + f.size}
                initial={{ opacity: 0, y: 40, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.06 }}
                className="glass rounded-2xl p-5 flex gap-4 items-start relative overflow-hidden"
                style={{ boxShadow: `0 0 40px ${accent}22` }}
              >
                <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent }} />
                <div className="flex-1 pl-2">
                  <p className="font-medium truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB · step {i + 1}</p>
                  <input
                    value={notes[i] || ''}
                    onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                    placeholder="quiet note for this cascade step"
                    className="mt-2 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#5AC8FA]/40"
                  />
                </div>
                <div className="w-3 h-3 rounded-full mt-2 animate-pulse" style={{ background: accent }} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-3.5 rounded-full text-sm font-medium disabled:opacity-60 transition"
            style={{ background: accent, color: '#0b0b0d' }}
          >
            {busy ? 'cascading shares…' : 'publish cascade with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-6">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-4"
              >
                <p className="text-sm font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#5AC8FA] text-sm break-all underline mt-1 inline-block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-12 text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
