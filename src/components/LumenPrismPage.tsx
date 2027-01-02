import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

const PRISM = ['#FF375F', '#FF9F0A', '#FFD60A', '#30D158', '#64D2FF', '#0A84FF', '#BF5AF2'];

export default function LumenPrismPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState(PRISM[4]);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setAccent((c) => {
        const i = PRISM.indexOf(c);
        return PRISM[(i + 1) % PRISM.length];
      });
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) {
      setFiles((prev) => [...prev, ...dropped].slice(0, 10));
      setResults([]);
      setError(null);
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length) {
      setFiles((prev) => [...prev, ...selected].slice(0, 10));
      setResults([]);
      setError(null);
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const publish = async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const res = await publishLocalFile(file, {
        caption: sharedNote || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { prism: true, index: i, sharedNote: sharedNote || null },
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
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] tracking-wide mb-2" style={{ color: accent }}>Lumen Prism</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Prism landings.</h1>
          <p className="text-neutral-400 mt-2">Drop files. They settle with staggered springs under a living prism accent. Shared quiet note. Uploads to the public database. Soft size notes only. Polished Discord embeds on every link.</p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.015 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="glass rounded-[42px] p-10 text-center border-2 border-dashed border-white/10 cursor-pointer"
        >
          <input type="file" multiple onChange={onSelect} className="hidden" id="prism-files" />
          <label htmlFor="prism-files" className="block cursor-pointer">
            <motion.div
              className="w-16 h-16 mx-auto rounded-3xl grid place-items-center mb-4"
              animate={{ background: accent + '22' }}
              transition={{ duration: 1.2 }}
            >
              <svg className="w-8 h-8" style={{ color: accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </motion.div>
            <p className="text-white font-medium">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files or click to choose'}</p>
          </label>
        </motion.div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-2"
            >
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 17, delay: i * 0.05 }}
                  className="glass rounded-2xl p-3 flex items-center justify-between text-sm"
                >
                  <span className="text-white truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  <button onClick={() => removeFile(i)} className="text-neutral-500 hover:text-white text-xs ml-2">remove</button>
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
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared quiet note"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/20"
          />
          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-500">Prism accent (living)</span>
            <div className="w-8 h-8 rounded-full border border-white/10" style={{ background: accent }} />
          </div>
          <button
            onClick={publish}
            disabled={!files.length || uploading}
            className="w-full rounded-2xl py-3.5 text-white font-medium disabled:opacity-40 transition"
            style={{ background: accent }}
          >
            {uploading ? 'refracting…' : 'Publish prism'}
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
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 19 }}
              className="glass rounded-3xl p-6 mt-6 space-y-3 border border-white/5"
            >
              <p className="text-sm text-white text-center mb-2">Refracted. Discord embeds ready on every link.</p>
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.045, type: 'spring', stiffness: 140, damping: 18 }}
                  className="text-xs"
                >
                  <p className="text-neutral-300 truncate">{r.name}</p>
                  <code className="block break-all mt-0.5" style={{ color: accent }}>{r.embed}</code>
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
