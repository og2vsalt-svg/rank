import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AuroraDropPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [color, setColor] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed: string; name: string; warn?: string | null }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const ref = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles(prev => [...prev, ...next].slice(0, 12));
  };

  const publishAll = async () => {
    if (!files.length) return;
    setBusy(true);
    const out: typeof results = [];
    const w: string[] = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: note || 'aurora drop',
        color,
        cardTitle: file.name,
        meta: { theme: 'aurora' },
      });
      if (res.ok && res.embed) {
        out.push({ embed: res.embed, name: file.name, warn: res.warn });
        if (res.warn) w.push(`${file.name}: ${res.warn}`);
      }
    }
    setResults(out);
    setWarns(w);
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-white pt-24 px-6 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <motion.div
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#5AC8FA] blur-3xl"
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-20 right-0 w-80 h-80 rounded-full bg-[#AF52DE] blur-3xl"
          animate={{ x: [0, -30, 0], y: [0, 50, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="max-w-lg mx-auto text-center relative z-10">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-4xl md:text-5xl font-semibold tracking-tight"
        >
          Aurora drop.
        </motion.h1>
        <p className="text-neutral-400 text-sm mt-2 mb-8">
          Several files. One soft note. Glowing springs. Polished embeds.
        </p>

        <motion.div
          whileHover={{ scale: 1.01 }}
          className="glass rounded-[2rem] p-10 border-dashed border-2 border-white/10 cursor-pointer"
          onClick={() => ref.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
        >
          <input
            ref={ref}
            type="file"
            multiple
            hidden
            onChange={e => addFiles(e.target.files)}
          />
          <p className="text-neutral-300">
            {files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'drop several here'}
          </p>
        </motion.div>

        {files.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
            <div className="text-left text-xs text-neutral-500 space-y-1 max-h-32 overflow-auto">
              {files.map((f, i) => (
                <div key={i} className="truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</div>
              ))}
            </div>
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="shared note"
              className="w-full bg-white/5 rounded-xl px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-white/20"
            />
            <div className="flex items-center justify-center gap-3">
              <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 rounded-full border-0" />
              <span className="text-xs text-neutral-500">accent</span>
            </div>
            {files.some(f => f.size > 40 * 1024 * 1024) && (
              <p className="text-amber-400 text-xs">some files are large — may feel slow</p>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={publishAll}
              disabled={busy}
              className="w-full py-3 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
            >
              {busy ? 'publishing…' : 'publish all'}
            </motion.button>
          </motion.div>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 glass rounded-2xl p-5 text-left text-sm space-y-3"
            >
              {warns.length > 0 && warns.map((w, i) => <p key={i} className="text-amber-400 text-xs">{w}</p>)}
              {results.map((r, i) => (
                <div key={i}>
                  <p className="text-xs text-neutral-500 truncate">{r.name}</p>
                  <a href={r.embed} className="text-[#5AC8FA] break-all underline text-sm">{r.embed}</a>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <button onClick={() => navigate('home')} className="mt-10 text-sm text-neutral-500 hover:text-white transition-colors">
          ← home
        </button>
      </div>
    </div>
  );
}
