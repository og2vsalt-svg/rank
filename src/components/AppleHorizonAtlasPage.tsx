import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AppleHorizonAtlasPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) {
      setFiles((prev) => [...prev, ...dropped].slice(0, 16));
      setResults([]);
      setError(null);
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length) {
      setFiles((prev) => [...prev, ...selected].slice(0, 16));
      setResults([]);
      setError(null);
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setNotes((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });
  };

  const setNote = (idx: number, val: string) => {
    setNotes((prev) => ({ ...prev, [idx]: val }));
  };

  const publish = async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || '';
      const res = await publishLocalFile(file, {
        caption: note || title || undefined,
        color: accent,
        cardTitle: title ? `${title} — ${file.name}` : file.name,
        meta: { atlas: true, atlasTitle: title || null, index: i },
      });
      if (res.ok && res.id && res.embed) {
        out.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${file.name}`);
        setUploading(false);
        return;
      }
    }
    setResults(out);
    setUploading(false);
  };

  const large = files.some((f) => f.size > 40 * 1024 * 1024);
  const warn = large ? 'one or more large drops. the browser may feel slow while they send. no hard cap.' : null;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Horizon atlas</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Map local files.</h1>
          <p className="text-neutral-400 mt-2">Drop several. Shared title, per-item notes. Uploads to the public database. Soft size notes only. Polished Discord embeds on every link.</p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.02 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="glass rounded-[42px] p-10 text-center border-2 border-dashed border-white/10 cursor-pointer"
        >
          <input type="file" multiple onChange={onSelect} className="hidden" id="atlas-files" />
          <label htmlFor="atlas-files" className="block cursor-pointer">
            <div className="w-16 h-16 mx-auto rounded-3xl grid place-items-center mb-4" style={{ background: accent + '22' }}>
              <svg className="w-8 h-8" style={{ color: accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-white font-medium">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files or click to choose'}</p>
          </label>
        </motion.div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-3"
            >
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.03 }}
                  className="glass rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</span>
                    <button onClick={() => removeFile(i)} className="text-neutral-500 hover:text-white text-xs">remove</button>
                  </div>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => setNote(i, e.target.value)}
                    placeholder="Optional note for this file"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/30"
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {warn && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-amber-400/80 text-center mt-4"
            >
              {warn}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-6 space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional shared horizon title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
          />
          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-8 h-8 rounded-full border-0 cursor-pointer"
            />
          </div>
          <button
            onClick={publish}
            disabled={!files.length || uploading}
            className="w-full rounded-2xl py-3.5 bg-[#0A84FF] text-white font-medium disabled:opacity-40 transition"
          >
            {uploading ? 'sending…' : 'Publish atlas'}
          </button>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-400 text-center mt-4">
              {error}
            </motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="glass rounded-3xl p-6 mt-6 space-y-3 border border-white/5"
            >
              <p className="text-sm text-white text-center mb-2">Mapped. Discord embeds ready on every link.</p>
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 140, damping: 18 }}
                  className="text-xs"
                >
                  <p className="text-neutral-300 truncate">{r.name}</p>
                  <code className="block text-[#0A84FF] break-all mt-0.5">{r.embed}</code>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.embed)}
                    className="mt-1 text-neutral-500 hover:text-white"
                  >
                    copy
                  </button>
                  {r.warn && <p className="text-amber-400/70 mt-1">{r.warn}</p>}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
