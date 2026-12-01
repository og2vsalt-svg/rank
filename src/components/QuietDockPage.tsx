import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function QuietDockPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [lockPass, setLockPass] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(8).then(setRecent).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files);
    if (list.length) setFiles((prev) => [...prev, ...list]);
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const shareAll = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    setProgress(0);
    const outs: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        lockPass: lockPass.trim() || undefined,
      });
      if (!res.ok || !res.id || !res.embed) {
        setError(res.error || `failed on ${file.name}`);
        setBusy(false);
        return;
      }
      outs.push({ id: res.id, embed: res.embed, name: file.name, warn: res.warn });
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setResults(outs);
    setBusy(false);
    setFiles([]);
    listPublicShares(8).then(setRecent).catch(() => {});
  };

  const totalSize = files.reduce((n, f) => n + f.size, 0);
  const large = totalSize > 40 * 1024 * 1024;

  return (
    <div className="min-h-screen pt-28 px-5 pb-24 max-w-2xl mx-auto mesh">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet dock</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1">Dock quietly.</h1>
          <p className="text-neutral-400 mt-2 text-sm max-w-md mx-auto">
            Sequential multi-file arrivals. Optional lock, shared caption, accent glow. Soft size warnings only. Polished Discord embeds on every link.
          </p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2rem] p-14 text-center border-2 border-dashed cursor-pointer transition-colors ${dragging ? 'border-[#0A84FF] bg-white/8' : 'border-white/12'}`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready to dock` : 'Drop files or click to choose'}</p>
          {files.length > 0 && <p className="text-xs text-neutral-500 mt-2">{(totalSize / 1024 / 1024).toFixed(1)} MB total</p>}
        </div>

        {large && (
          <p className="text-amber-400/90 text-xs text-center">Large batch — may feel slow while uploading. No hard limit.</p>
        )}

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              {files.map((f, i) => (
                <div key={i} className="glass rounded-2xl px-4 py-3 flex items-center justify-between text-sm">
                  <span className="truncate text-white">{f.name}</span>
                  <button onClick={() => removeFile(i)} className="text-neutral-500 hover:text-white text-xs ml-3">remove</button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-3">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared caption for Discord cards"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <input
            value={lockPass}
            onChange={(e) => setLockPass(e.target.value)}
            placeholder="Optional lock password (leave blank for open)"
            type="password"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-500">Accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
            <span className="text-xs text-neutral-400">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={shareAll}
          className="w-full py-3.5 text-white rounded-full text-sm font-medium disabled:opacity-40"
          style={{ background: accent }}
        >
          {busy ? `Docking… ${progress}%` : 'Dock all shares'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-5 space-y-4"
            >
              <p className="text-xs text-neutral-500">Share links (Discord embeds ready)</p>
              {results.map((r) => (
                <div key={r.id} className="space-y-1 border-b border-white/5 pb-3 last:border-0 last:pb-0">
                  <p className="text-xs text-neutral-400 truncate">{r.name}</p>
                  <p className="text-sm text-white break-all font-medium">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => navigator.clipboard.writeText(r.embed)}
                      className="flex-1 py-2.5 glass rounded-full text-xs"
                    >Copy</button>
                    <button
                      onClick={() => navigate('share', r.id)}
                      className="flex-1 py-2.5 bg-white/10 rounded-full text-xs"
                    >Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent docks</p>
            <div className="grid gap-3">
              {recent.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl px-4 py-3 text-left hover:bg-white/5 transition apple-card"
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{s.caption || 'docked quietly'}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
