import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAppleNexusPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('quiet nexus');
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
          cardTitle: `${title} — ${file.name}`,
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
    <div className="min-h-screen bg-[#050506] text-white pt-20 px-6 pb-20">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">quiet apple nexus</p>
          <h1 className="text-5xl font-semibold tracking-tight">Living nexus.</h1>
          <p className="text-neutral-400 mt-4 max-w-2xl mx-auto">Drop local files into a connected nexus of frosted glass cards. They settle with staggered Apple-style springs. Shared title, per-file quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.</p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared nexus title"
            className="glass px-4 py-3 rounded-2xl text-sm outline-none border border-white/10 focus:border-[#0A84FF]/50 w-full sm:w-80"
          />
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <motion.div
          whileHover={{ scale: 1.005 }}
          className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-white/10 cursor-pointer mb-12"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-2xl font-medium">Drop into the nexus</p>
          <p className="text-sm text-neutral-500 mt-3">click or drag · soft warnings only</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-4 mb-10">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, y: 30, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.05 }}
                className="glass rounded-3xl p-5 relative"
              >
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />
                <p className="font-medium truncate pr-4">{f.name}</p>
                <p className="text-xs text-neutral-500 mt-1">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                <input
                  value={notes[i] || ''}
                  onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                  placeholder="quiet note for this node"
                  className="mt-3 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#0A84FF]/40"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-4 bg-[#0A84FF] rounded-full text-base font-medium disabled:opacity-60 transition-transform hover:scale-[1.01] active:scale-[0.98]"
          >
            {busy ? 'connecting shares…' : 'publish nexus with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-4 mt-8">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, type: 'spring' }}
                className="glass rounded-2xl p-5"
              >
                <p className="font-medium">{r.name}</p>
                {r.warn && <p className="text-xs text-amber-400 mt-1">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline mt-2 block">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-16 text-sm text-neutral-500 hover:text-white transition-colors">← home</button>
      </div>
    </div>
  );
}
