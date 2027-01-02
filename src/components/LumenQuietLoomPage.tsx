import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenQuietLoomPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files);
    if (list.length) {
      setFiles(list);
      setNotes(list.map(() => ''));
      setResults([]);
      setError(null);
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) {
      setFiles(list);
      setNotes(list.map(() => ''));
      setResults([]);
      setError(null);
    }
  };

  const updateNote = (i: number, v: string) => {
    const next = [...notes];
    next[i] = v;
    setNotes(next);
  };

  const publish = async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const res = await publishLocalFile(f, {
        caption: notes[i] || undefined,
        color: accent,
        cardTitle: f.name,
      });
      if (res.ok && res.id && res.embed) {
        out.push({ id: res.id, embed: res.embed, name: f.name, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${f.name}`);
        setUploading(false);
        return;
      }
    }
    setResults(out);
    setUploading(false);
  };

  const large = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Quiet loom</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Weave local files.</h1>
          <p className="text-neutral-400 mt-2">Multi-file silk desk. Soft size notes only. Uploads to the public database. Polished Discord embeds on every link.</p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.015 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="glass rounded-[42px] p-10 text-center border-2 border-dashed border-white/10 cursor-pointer"
        >
          <input type="file" multiple onChange={onSelect} className="hidden" id="loom-files" />
          <label htmlFor="loom-files" className="block cursor-pointer">
            <div className="w-16 h-16 mx-auto rounded-3xl grid place-items-center mb-4" style={{ background: accent + '22' }}>
              <svg className="w-8 h-8" style={{ color: accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-white font-medium">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click to choose'}</p>
          </label>
        </motion.div>

        <AnimatePresence>
          {large && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-amber-400/80 text-center mt-4"
            >
              one or more drops are large. the browser may feel slow while they send. no hard cap.
            </motion.p>
          )}
        </AnimatePresence>

        {files.length > 0 && (
          <div className="mt-8 space-y-3">
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.06 }}
                className="glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center border border-white/5"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <input
                  value={notes[i] || ''}
                  onChange={(e) => updateNote(i, e.target.value)}
                  placeholder="Optional note"
                  className="flex-1 bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
                />
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-4 items-center">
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
            className="flex-1 rounded-2xl py-3.5 bg-[#0A84FF] text-white font-medium disabled:opacity-40 transition"
          >
            {uploading ? 'weaving…' : 'Publish to loom'}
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
              className="glass rounded-3xl p-6 mt-6 space-y-4 border border-white/5"
            >
              <p className="text-sm text-white text-center">Woven. Discord embeds ready on every link.</p>
              {results.map((r) => (
                <div key={r.id} className="text-center">
                  <p className="text-xs text-neutral-400 mb-1">{r.name}</p>
                  <code className="block text-xs text-[#0A84FF] break-all mb-2">{r.embed}</code>
                  <button
                    onClick={() => navigator.clipboard.writeText(r.embed)}
                    className="px-4 py-1.5 glass rounded-full text-xs"
                  >
                    Copy
                  </button>
                  {r.warn && <p className="text-xs text-amber-400/70 mt-1">{r.warn}</p>}
                </div>
              ))}
              <button onClick={() => navigate('share')} className="block mx-auto mt-2 text-sm text-neutral-500 hover:text-white">
                Browse shares
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
