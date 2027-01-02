import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenVelvetPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [lockPass, setLockPass] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      setFile(f);
      setResult(null);
      setError(null);
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setResult(null);
      setError(null);
    }
  };

  const publish = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    const res = await publishLocalFile(file, {
      caption: note || undefined,
      color: accent,
      cardTitle: file.name,
      lockPass: lockPass || undefined,
    });
    setUploading(false);
    if (res.ok && res.id && res.embed) {
      setResult({ id: res.id, embed: res.embed, warn: res.warn });
    } else {
      setError(res.error || 'could not publish');
    }
  };

  const warn = file && file.size > 40 * 1024 * 1024 ? 'large drop. the browser may feel slow while it sends. no hard cap.' : null;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 15 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] tracking-wide mb-2" style={{ color: accent }}>Lumen Velvet</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Cascading quiet.</h1>
          <p className="text-neutral-400 mt-2">A single local file settles into velvet. Optional lock. Living accent. Soft size notes only. Polished Discord embeds on every link.</p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.02 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="glass rounded-[42px] p-10 text-center border-2 border-dashed border-white/10 cursor-pointer"
        >
          <input type="file" onChange={onSelect} className="hidden" id="velvet-file" />
          <label htmlFor="velvet-file" className="block cursor-pointer">
            <div className="w-16 h-16 mx-auto rounded-3xl grid place-items-center mb-4" style={{ background: accent + '22' }}>
              <svg className="w-8 h-8" style={{ color: accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-white font-medium">{file ? file.name : 'Drop a file or click to choose'}</p>
            {file && <p className="text-xs text-neutral-500 mt-1">{(file.size / 1024 / 1024).toFixed(1)} MB</p>}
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
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional quiet note"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#BF5AF2]/40"
          />
          <input
            value={lockPass}
            onChange={(e) => setLockPass(e.target.value)}
            placeholder="Optional lock password"
            type="password"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#BF5AF2]/40"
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
            disabled={!file || uploading}
            className="w-full rounded-2xl py-3.5 text-white font-medium disabled:opacity-40 transition"
            style={{ background: accent }}
          >
            {uploading ? 'settling…' : 'Publish to velvet'}
          </button>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-400 text-center mt-4">
              {error}
            </motion.p>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 110, damping: 18 }}
              className="glass rounded-3xl p-6 mt-6 text-center border border-white/5"
            >
              <p className="text-sm text-white mb-2">Settled. Discord embeds ready.</p>
              <code className="block text-xs break-all mb-3" style={{ color: accent }}>{result.embed}</code>
              <button
                onClick={() => navigator.clipboard.writeText(result.embed)}
                className="px-5 py-2 glass rounded-full text-sm"
              >
                Copy link
              </button>
              {result.warn && <p className="text-xs text-amber-400/70 mt-3">{result.warn}</p>}
              <button onClick={() => navigate('share', result.id)} className="block mx-auto mt-4 text-sm text-neutral-500 hover:text-white">
                Open share
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
