import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function LumenTimelinePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<{ file: File; note: string; id: string }[]>([]);
  const [title, setTitle] = useState('Quiet Timeline');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; note: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) {
      setFiles((prev) => [
        ...prev,
        ...dropped.map((f) => ({ file: f, note: '', id: Math.random().toString(36).slice(2) })),
      ].slice(0, 16));
    }
  }, []);

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const item of files) {
      const res = await publishLocalFile(item.file, {
        caption: item.note.trim() || title,
        color: accent,
        cardTitle: item.file.name,
        meta: { timeline: true, sharedTitle: title },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: item.file.name, note: item.note });
      } else {
        setError(res.error || `failed on ${item.file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  const hasLarge = files.some((f) => f.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen timeline</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Sequential quiet arrivals.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop local files into a living vertical timeline. Attach a quiet note to each step. Shared title and accent. Soft size warnings only. Every link ships with polished Discord embeds.</p>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2.5rem] p-12 text-center border-2 border-dashed border-white/15 hover:border-white/30 cursor-pointer"
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => {
            const next = Array.from(e.target.files || []);
            setFiles((prev) => [...prev, ...next.map((f) => ({ file: f, note: '', id: Math.random().toString(36).slice(2) }))].slice(0, 16));
          }} />
          <p className="text-neutral-200">{files.length ? `${files.length} steps ready` : 'Drop files or click to build the timeline'}</p>
        </div>

        {hasLarge && <p className="text-amber-400/90 text-xs text-center">Large files may feel slow. No hard limits.</p>}

        <div className="space-y-4">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Timeline title" className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none" />
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0" />
          </div>
        </div>

        {files.length > 0 && (
          <div className="space-y-3">
            {files.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-4 flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-[#0A84FF]/20 flex items-center justify-center text-xs text-[#0A84FF] shrink-0">{i + 1}</div>
                <div className="flex-1 space-y-2">
                  <p className="text-sm text-white truncate">{item.file.name}</p>
                  <input
                    value={item.note}
                    onChange={(e) => setFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, note: e.target.value } : f))}
                    placeholder="Quiet note for this step"
                    className="w-full bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Sealing timeline…' : 'Publish timeline shares'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 text-center">Timeline links (Discord embeds ready)</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all mt-1">{r.embed}</p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                    <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
