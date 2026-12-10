import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietAuroraPathPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ url?: string; warn?: string; name: string }[]>([]);
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (list.length) setFiles((prev) => [...prev, ...list]);
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) setFiles((prev) => [...prev, ...list]);
  };

  const remove = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const publishAll = async () => {
    if (!files.length) return;
    setBusy(true);
    setResults([]);
    const out: { url?: string; warn?: string; name: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || title || undefined;
      try {
        const res = await publishLocalFile(file, { caption: note, color: '#5AC8FA' });
        if (res.ok && res.id) {
          const urls = shareUrls(res.id);
          out.push({ url: urls.embed, warn: res.warn || undefined, name: file.name });
          try { await navigator.clipboard.writeText(urls.embed); } catch {}
        } else {
          out.push({ name: file.name, warn: res.error });
        }
      } catch (e: any) {
        out.push({ name: file.name, warn: e?.message || 'failed' });
      }
    }
    setResults(out);
    setBusy(false);
  };

  const positions = useMemo(() => {
    return files.map((_, i) => {
      const y = i * 110;
      const x = Math.sin(i * 0.8) * 80 + (i % 2 === 0 ? -20 : 20);
      return {
        x,
        y,
        delay: i * 0.06,
        hue: (i * 25) % 360,
      };
    });
  }, [files]);

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">quiet aurora path</p>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-white leading-none mb-4">
            A living path of light.
          </h1>
          <p className="text-neutral-400 text-sm md:text-base max-w-lg mx-auto leading-relaxed">
            Drop several local files. They settle along a quiet vertical aurora path of frosted glass cards with soft color drifts and staggered Apple-style springs. Shared title, per-file notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>
        </motion.div>

        <div
          className={`relative mx-auto mb-10 rounded-[2.5rem] border-2 border-dashed min-h-[480px] flex items-start justify-center transition overflow-visible pt-8 ${dragging ? 'border-[#5AC8FA] bg-white/5' : 'border-white/10'}`}
        >
          {files.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-center">
              <div>
                <p className="text-neutral-400 text-sm mb-4">Drag files here</p>
                <label className="inline-block px-6 py-2.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium cursor-pointer">
                  choose files
                  <input type="file" multiple className="hidden" onChange={onChange} />
                </label>
              </div>
            </div>
          )}
          <AnimatePresence>
            {files.map((file, i) => {
              const pos = positions[i];
              const sizeMb = (file.size / 1024 / 1024).toFixed(1);
              const warn = file.size > 40 * 1024 * 1024;
              return (
                <motion.div
                  key={file.name + i}
                  initial={{ opacity: 0, scale: 0.5, y: -40 }}
                  animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
                  exit={{ opacity: 0, scale: 0.4 }}
                  transition={{ type: 'spring', stiffness: 100, damping: 16, delay: pos.delay }}
                  className="absolute glass rounded-3xl p-4 w-48 shadow-2xl border border-white/10"
                  style={{ 
                    background: `linear-gradient(135deg, hsla(${pos.hue}, 70%, 55%, 0.15), hsla(${(pos.hue + 40) % 360}, 60%, 50%, 0.08))`,
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-medium text-white truncate pr-2">{file.name}</p>
                    <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs">×</button>
                  </div>
                  <p className="text-[10px] text-neutral-500 mb-2">{sizeMb} MB{warn ? ' · large' : ''}</p>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => setNotes((n) => ({ ...n, [i]: e.target.value }))}
                    placeholder="quiet note"
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-2 py-1 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none"
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="max-w-md mx-auto space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy || !files.length}
            onClick={publishAll}
            className="w-full px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'publishing path…' : `publish ${files.length || ''} file${files.length === 1 ? '' : 's'}`}
          </motion.button>
        </div>

        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 space-y-3 max-w-lg mx-auto"
          >
            {results.map((r, i) => (
              <div key={i} className="glass rounded-2xl p-4 text-left">
                <p className="text-xs text-neutral-400 mb-1">{r.name}</p>
                {r.url ? (
                  <p className="text-sm text-white break-all">{r.url}</p>
                ) : null}
                {r.warn && <p className="text-xs text-amber-300/80 mt-1">{r.warn}</p>}
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
