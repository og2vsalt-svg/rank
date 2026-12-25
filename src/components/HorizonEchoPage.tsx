import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HorizonEchoPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('Horizon echo');
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#5AC8FA');
  const [results, setResults] = useState<{ embed: string; warn?: string; id: string; name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
  }, []);

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    const newResults = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: caption || title,
          color,
          cardTitle: title || file.name,
          meta: { sequence: files.indexOf(file) },
        });
        if (res.ok && res.embed && res.id) {
          newResults.push({ embed: res.embed, warn: res.warn || undefined, id: res.id, name: file.name });
        }
      } catch {}
    }
    setResults(newResults);
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-20 px-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-14"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">horizon echo</p>
          <h1 className="text-5xl font-semibold tracking-tight">Echoes across the horizon.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Drop several local files. They land as sequenced shares with staggered springs. Soft size warnings only — never hard limits. Live Discord embeds.</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10">
          <div className="space-y-6">
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="shared title"
              className="w-full bg-white/5 rounded-2xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-[#5AC8FA]/40 transition-colors"
            />
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="quiet caption that travels with every echo"
              rows={3}
              className="w-full bg-white/5 rounded-2xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-[#5AC8FA]/40 resize-none"
            />
            <div className="flex items-center gap-3">
              <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
              <span className="text-sm text-neutral-400">horizon accent</span>
            </div>

            <motion.div
              whileHover={{ scale: 1.005 }}
              className="glass rounded-[1.75rem] p-14 text-center border-2 border-dashed border-white/10 cursor-pointer"
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
              onClick={() => inputRef.current?.click()}
            >
              <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && add(e.target.files)} />
              <p className="text-lg">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files into the echo'}</p>
              <p className="text-xs text-neutral-500 mt-2">click or drag · no hard limits · large drops may feel slow</p>
            </motion.div>

            {files.length > 0 && (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {files.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, type: 'spring', stiffness: 140, damping: 18 }}
                    className="text-xs text-neutral-400 flex justify-between px-2"
                  >
                    <span className="truncate">{f.name}</span>
                    <span>{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  </motion.div>
                ))}
              </div>
            )}

            {files.length > 0 && results.length === 0 && (
              <button
                onClick={publish}
                disabled={busy}
                className="w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-60 transition-opacity"
              >
                {busy ? 'echoing shares…' : 'publish echoes with embeds'}
              </button>
            )}
          </div>

          <div>
            <p className="text-xs text-neutral-500 mb-4 uppercase tracking-widest">live horizon preview</p>
            <motion.div
              layout
              className="glass rounded-2xl overflow-hidden border border-white/10"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 110, damping: 20 }}
            >
              <div className="h-1.5" style={{ background: color }} />
              <div className="p-5">
                <p className="font-medium text-sm truncate">{title || 'Horizon echo'}</p>
                <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{caption || 'Sequenced shares across the horizon'}</p>
                {files.length > 0 && <p className="text-[11px] text-neutral-500 mt-3">{files.length} file{files.length > 1 ? 's' : ''}</p>}
              </div>
            </motion.div>

            <AnimatePresence>
              {results.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 space-y-3"
                >
                  {results.map((r, i) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 16 }}
                      className="glass rounded-2xl p-4"
                    >
                      {r.warn && <p className="text-xs text-amber-400 mb-2">{r.warn}</p>}
                      <p className="text-xs text-neutral-500 mb-1 truncate">{r.name}</p>
                      <a href={r.embed} className="text-[#5AC8FA] text-sm break-all underline">{r.embed}</a>
                      <button
                        onClick={() => navigator.clipboard.writeText(r.embed)}
                        className="mt-2 block text-xs text-neutral-400 hover:text-white"
                      >copy link</button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button onClick={() => navigate('')} className="mt-14 text-sm text-neutral-500 hover:text-white transition-colors">← home</button>
      </div>
    </div>
  );
}
