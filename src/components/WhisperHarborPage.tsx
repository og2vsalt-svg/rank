import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function WhisperHarborPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [sharedCaption, setSharedCaption] = useState('');
  const [color, setColor] = useState('#64D2FF');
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
      const note = notes[i] || sharedCaption;
      try {
        const res = await publishLocalFile(file, {
          caption: note,
          color,
          cardTitle: sharedTitle || file.name,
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
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#64D2FF] text-sm tracking-widest uppercase mb-3">whisper harbor</p>
          <h1 className="text-5xl font-semibold tracking-tight">Quiet arrivals.</h1>
          <p className="text-neutral-400 mt-4 max-w-2xl mx-auto leading-relaxed">
            Drop local files into a calm harbor. Shared title and caption wrap every share. Per-file notes settle with staggered Apple springs. Soft size warnings only. Every link ships with a polished Discord embed.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <input
            value={sharedTitle}
            onChange={e => setSharedTitle(e.target.value)}
            placeholder="shared card title"
            className="glass rounded-2xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-[#64D2FF]/40"
          />
          <input
            value={sharedCaption}
            onChange={e => setSharedCaption(e.target.value)}
            placeholder="shared quiet caption"
            className="glass rounded-2xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-[#64D2FF]/40"
          />
        </div>

        <div className="flex justify-center mb-8">
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.004 }}
          className="glass rounded-[2rem] p-16 text-center border-2 border-dashed border-white/10 cursor-pointer mb-10"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-xl">Drop files into the harbor</p>
          <p className="text-sm text-neutral-500 mt-2">click or drag · no hard limits</p>
        </motion.div>

        <div className="space-y-3 mb-8">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 150, damping: 18, delay: i * 0.05 }}
                className="glass rounded-2xl p-4 flex gap-4 items-start"
              >
                <div className="flex-1">
                  <p className="font-medium truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                    placeholder="per-file whisper (overrides shared caption)"
                    className="mt-2 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#64D2FF]/40"
                  />
                </div>
                <div className="w-3 h-3 rounded-full mt-2" style={{ background: color }} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'settling into harbor…' : 'publish all with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-6">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-2xl p-4"
              >
                <p className="text-sm font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#64D2FF] text-sm break-all underline mt-1 inline-block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-12 text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
