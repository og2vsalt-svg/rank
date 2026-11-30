import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Link as LinkIcon, Check, AlertCircle } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function DirectSharePage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<{ id?: string; url?: string; embed?: string; warn?: string | null; error?: string } | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const share = async () => {
    if (!file) return;
    setStatus('uploading');
    const res = await publishLocalFile(file, { caption: caption || undefined });
    if (res.ok) {
      setResult(res);
      setStatus('done');
    } else {
      setResult({ error: res.error });
      setStatus('error');
    }
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen mesh pt-28 pb-16 px-6">
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase mb-2">direct share</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Drop a file. Get a link.</h1>
          <p className="text-neutral-400 mt-3 text-sm leading-relaxed">
            Uploads straight to the cloud. Soft warning only if it’s large. Discord embed ready.
          </p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.02 : 1, borderColor: dragging ? '#0A84FF' : 'rgba(255,255,255,0.09)' }}
          className="glass rounded-3xl p-10 text-center cursor-pointer relative"
        >
          <input type="file" onChange={onFile} className="absolute inset-0 opacity-0 cursor-pointer" />
          <Upload className="mx-auto mb-4 text-neutral-500" size={32} />
          <p className="text-white font-medium">{file ? file.name : 'Drop a file or click to choose'}</p>
          <p className="text-xs text-neutral-500 mt-1">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : 'Any type. No hard limits.'}</p>
        </motion.div>

        {file && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 space-y-4"
          >
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional caption for the embed"
              className="w-full glass rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-600 outline-none"
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={share}
              disabled={status === 'uploading'}
              className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
            >
              {status === 'uploading' ? 'Uploading…' : 'Share now'}
            </motion.button>
            {file.size > 40 * 1024 * 1024 && (
              <p className="text-xs text-amber-400/80 text-center">Large file. Upload may feel slow. No hard cap.</p>
            )}
          </motion.div>
        )}

        <AnimatePresence>
          {status === 'done' && result?.embed && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 glass rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-emerald-400">
                <Check size={16} />
                <span className="text-sm font-medium">Shared</span>
              </div>
              <div className="flex items-center gap-2 bg-black/30 rounded-2xl px-4 py-3">
                <LinkIcon size={14} className="text-neutral-500" />
                <code className="text-xs text-neutral-300 flex-1 truncate">{result.embed}</code>
                <button onClick={() => copy(result.embed!)} className="text-xs text-[#0A84FF]">copy</button>
              </div>
              {result.warn && <p className="text-xs text-amber-400/80">{result.warn}</p>}
              <button onClick={() => navigate('share', result.id)} className="text-xs text-neutral-400 hover:text-white">open share →</button>
            </motion.div>
          )}
          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 flex items-center gap-2 text-red-400 text-sm"
            >
              <AlertCircle size={16} />
              {result?.error || 'Something went wrong'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
