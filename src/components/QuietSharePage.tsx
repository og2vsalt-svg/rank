import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Link as LinkIcon, Check, AlertCircle } from 'lucide-react';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietSharePage() {
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<{ url?: string; embed?: string; warn?: string | null; error?: string } | null>(null);

  const onDrop = useCallback(async (files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    setStatus('uploading');
    setResult(null);
    const res = await publishLocalFile(file, { caption: 'Shared quietly via rankvault' });
    if (res.ok && res.id) {
      const urls = shareUrls(res.id);
      setResult({ url: urls.app, embed: urls.embed, warn: res.warn });
      setStatus('done');
    } else {
      setResult({ error: res.error || 'Upload failed' });
      setStatus('error');
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        className="w-full max-w-lg"
      >
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); onDrop(e.dataTransfer.files); }}
          className={`relative rounded-3xl border-2 border-dashed p-12 text-center transition-all duration-300 ${
            dragging ? 'border-[#0A84FF] bg-[#0A84FF]/5' : 'border-neutral-700 hover:border-neutral-500'
          }`}
        >
          <Upload className="mx-auto mb-4 text-neutral-400" size={40} />
          <h2 className="text-2xl font-semibold tracking-tight mb-2">Quiet Share</h2>
          <p className="text-neutral-400 text-sm mb-6">Drop a file. Soft warnings only. Instant Discord-ready link.</p>
          <input
            type="file"
            className="hidden"
            id="file"
            onChange={(e) => e.target.files && onDrop(e.target.files)}
          />
          <label htmlFor="file" className="inline-block px-6 py-2.5 bg-white text-black rounded-full text-sm font-medium cursor-pointer hover:bg-neutral-100 transition">
            Choose file
          </label>
        </div>

        <AnimatePresence>
          {status === 'uploading' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-center text-sm text-neutral-400">
              uploading…
            </motion.div>
          )}
          {status === 'done' && result?.url && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-neutral-900 rounded-2xl space-y-3"
            >
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <Check size={16} /> Shared
              </div>
              <div className="flex items-center gap-2 text-sm">
                <LinkIcon size={14} className="text-neutral-400" />
                <a href={result.url} target="_blank" rel="noreferrer" className="text-[#0A84FF] hover:underline truncate">
                  {result.url}
                </a>
              </div>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
            </motion.div>
          )}
          {status === 'error' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex items-center gap-2 text-red-400 text-sm justify-center">
              <AlertCircle size={16} /> {result?.error}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
