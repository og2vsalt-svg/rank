import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietHorizonNestPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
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
          caption: [title, caption, note].filter(Boolean).join(' \u00b7 '),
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
    <div className="min-h-screen bg-[#050506] text-white pt-20 px-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#5AC8FA] text-xs tracking-[0.2em] uppercase mb-4">quiet horizon nest</p>
          <h1 className="text-5xl font-semibold tracking-tight">Nest on the horizon.</h1>
          <p className="text-neutral-400 mt-4 max-w-lg mx-auto leading-relaxed">
            Settle local files into a calm nest. Reorder freely. Share a title, caption, and soft notes.
            Soft size warnings only — never hard limits. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <div className="flex justify-center gap-6 mb-10 items-center">
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border border-white/10" />
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="shared title"
            className="bg-white/5 rounded-2xl px-4 py-2 text-sm outline-none border border-transparent focus:border-[#5AC8FA]/40 w-48"
          />
        </div>

        <textarea
          value={caption}
          onChange={e => setCaption(e.target.value)}
          placeholder="shared caption"
          className="w-full bg-white/5 rounded-2xl px-4 py-3 text-sm outline-none border border-transparent focus:border-[#5AC8FA]/30 mb-8 resize-none"
          rows={2}
        />

        <motion.div
          whileHover={{ scale: 1.004 }}
          className="glass rounded-[2rem] p-20 text-center border-2 border-dashed border-white/10 cursor-pointer mb-10"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
          <p className="text-xl tracking-tight">Drop into the nest</p>
          <p className="text-sm text-neutral-500 mt-2">click or drag · soft warnings only</p>
        </motion.div>

        <Reorder.Group axis="y" values={files} onReorder={setFiles} className="space-y-3 mb-8">
          <AnimatePresence>
            {files.map((f, i) => (
              <Reorder.Item key={f.name + f.size + i} value={f}>
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                  className="glass rounded-2xl p-4 flex gap-4 items-start cursor-grab active:cursor-grabbing"
                >
                  <div className="flex-1">
                    <p className="font-medium truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                    <input
                      value={notes[i] || ''}
                      onChange={e => setNotes(prev => { const n = [...prev]; n[i] = e.target.value; return n; })}
                      placeholder="quiet nest note"
                      className="mt-2 w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#5AC8FA]/40"
                    />
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full mt-2" style={{ background: color }} />
                </motion.div>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>

        {files.length > 0 && !results.length && (
          <button
            onClick={publishAll}
            disabled={busy}
            className="w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-60"
          >
            {busy ? 'settling into the nest…' : 'publish all with embeds'}
          </button>
        )}

        {results.length > 0 && (
          <div className="space-y-3 mt-8">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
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

        <button onClick={() => navigate('home')} className="mt-16 text-sm text-neutral-500 hover:text-white transition-colors">← home</button>
      </div>
    </div>
  );
}
