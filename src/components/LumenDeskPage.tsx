import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenDeskPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Array<{ name: string; embed: string; warn?: string | null }>>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles(prev => [...prev, ...dropped]);
  }, []);

  const onChoose = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list?.length) return;
    setFiles(prev => [...prev, ...Array.from(list)]);
  };

  const shareAll = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const next: typeof results = [];
    for (const file of files) {
      const caption = captions[file.name] || '';
      const res = await publishLocalFile(file, { caption: caption.trim() || undefined });
      if (res.ok && res.embed) {
        next.push({ name: file.name, embed: res.embed, warn: res.warn });
      } else {
        setError(res.error || `failed on ${file.name}`);
        break;
      }
    }
    setResults(next);
    setBusy(false);
  };

  const large = files.filter(f => f.size > 40 * 1024 * 1024).length;
  const totalSize = files.reduce((s, f) => s + f.size, 0);
  const sizeWarn = totalSize > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null;

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen desk</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Batch light drops</h1>
          <p className="text-neutral-400 mt-2 text-sm">Multiple local files to the database in one quiet motion. Soft size notes only. Discord embeds on every link.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2rem] p-12 text-center border-2 border-dashed cursor-pointer transition-colors ${dragging ? 'border-[#0A84FF] bg-white/8' : 'border-white/12'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onChoose} />
          <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file(s) ready` : 'Drop files or click to choose'}</p>
        </div>

        {(large > 0 || sizeWarn) && (
          <p className="text-amber-400/90 text-xs text-center">{sizeWarn || `${large} large file(s) — may feel slow while uploading. No hard limit.`}</p>
        )}

        {files.length > 0 && (
          <div className="space-y-3">
            {files.map((f) => (
              <div key={f.name + f.size} className="glass rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white truncate">{f.name}</span>
                  <span className="text-neutral-500 text-xs">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </div>
                <input
                  value={captions[f.name] || ''}
                  onChange={(e) => setCaptions(c => ({ ...c, [f.name]: e.target.value }))}
                  placeholder="Optional caption"
                  className="w-full bg-white/5 rounded-xl px-3 py-2 text-sm text-white outline-none placeholder:text-neutral-600"
                />
              </div>
            ))}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={shareAll}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Publishing…' : 'Publish all shares'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 uppercase tracking-wider">Share links (Discord ready)</p>
              {results.map((r) => (
                <div key={r.embed} className="glass rounded-2xl p-4 space-y-2">
                  <p className="text-sm text-white truncate">{r.name}</p>
                  <p className="text-xs text-neutral-400 break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <button
                    onClick={() => navigator.clipboard.writeText(r.embed)}
                    className="text-xs px-3 py-1.5 glass rounded-full"
                  >Copy</button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
