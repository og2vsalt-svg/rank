import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function DirectPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  }, []);

  const share = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setResult(null);
    const res = await publishLocalFile(file, { caption: caption.trim() || undefined });
    setBusy(false);
    if (!res.ok || !res.id || !res.embed) {
      setError(res.error || 'could not publish');
      return;
    }
    setResult({ id: res.id, embed: res.embed, warn: res.warn });
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">direct</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Drop. Share. Done.</h1>
          <p className="text-neutral-400 mt-2 text-sm">Local file to the cloud in one step. Soft size notes only. Discord-ready embeds.</p>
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
            className="hidden"
            onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
          />
          <p className="text-neutral-300 text-sm">{file ? file.name : 'Drop a file or click to choose'}</p>
          {file && <p className="text-xs text-neutral-500 mt-2">{(file.size / 1024 / 1024).toFixed(1)} MB</p>}
        </div>

        {file && file.size > 40 * 1024 * 1024 && (
          <p className="text-amber-400/90 text-xs text-center">Large file — may feel slow while uploading. No hard limit.</p>
        )}

        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional caption for the Discord card"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!file || busy}
          onClick={share}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Publishing…' : 'Publish share link'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-5 space-y-3"
            >
              <p className="text-xs text-neutral-500">Share link (Discord embeds ready)</p>
              <p className="text-sm text-white break-all font-medium">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => navigator.clipboard.writeText(result.embed)}
                  className="flex-1 py-2.5 glass rounded-full text-xs"
                >Copy</button>
                <button
                  onClick={() => navigate('share', result.id)}
                  className="flex-1 py-2.5 bg-white/10 rounded-full text-xs"
                >Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
