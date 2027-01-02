import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AppleQuietConstellationPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files);
    if (list.length) {
      setFiles(list);
      setResults([]);
      setError(null);
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) {
      setFiles(list);
      setResults([]);
      setError(null);
    }
  };

  const publish = async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    const next: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: note || undefined,
        color: accent,
        cardTitle: title || file.name,
        meta: { constellation: true, sharedTitle: title || null },
      });
      if (res.ok && res.id && res.embed) {
        next.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${file.name}`);
        setUploading(false);
        return;
      }
    }
    setResults(next);
    setUploading(false);
  };

  const large = files.some((f) => f.size > 40 * 1024 * 1024);
  const warn = large ? 'large constellation. the browser may feel slow while it sends. no hard cap.' : null;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Quiet constellation</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Drop local files into a living field.</h1>
          <p className="text-neutral-400 mt-2">Each settles with soft Apple spring motion. Shared title and note. Uploads to the public database. Soft size notes only. Polished Discord embeds on every link.</p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.015 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="glass rounded-[42px] p-10 text-center border-2 border-dashed border-white/10 cursor-pointer"
        >
          <input type="file" multiple onChange={onSelect} className="hidden" id="constellation-file" />
          <label htmlFor="constellation-file" className="block cursor-pointer">
            <div className="w-16 h-16 mx-auto rounded-3xl grid place-items-center mb-4" style={{ background: accent + '22' }}>
              <svg className="w-8 h-8" style={{ color: accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-white font-medium">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files or click to choose'}</p>
            {files.length > 0 && <p className="text-xs text-neutral-500 mt-1">{files.map(f => f.name).slice(0, 3).join(', ')}{files.length > 3 ? '…' : ''}</p>}
          </label>
        </motion.div>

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
            placeholder="Optional shared title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional quiet note"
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
            {uploading ? 'sending constellation…' : 'Publish constellation'}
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
              transition={{ type: 'spring', stiffness: 110, damping: 18 }}
              className="glass rounded-3xl p-6 mt-6 border border-white/5 space-y-4"
            >
              <p className="text-sm text-white text-center">Constellation filed. Discord embeds ready on every link.</p>
              <div className="grid gap-3">
                {results.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 160, damping: 20 }}
                    className="bg-black/20 rounded-2xl p-4 text-sm"
                  >
                    <p className="text-white font-medium truncate">{r.name}</p>
                    <code className="block text-xs text-[#0A84FF] break-all mt-1">{r.embed}</code>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => navigator.clipboard.writeText(r.embed)}
                        className="px-3 py-1 glass rounded-full text-xs"
                      >
                        Copy
                      </button>
                      <button onClick={() => navigate('share', r.id)} className="text-xs text-neutral-500 hover:text-white">
                        Open
                      </button>
                    </div>
                    {r.warn && <p className="text-xs text-amber-400/70 mt-1">{r.warn}</p>}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
