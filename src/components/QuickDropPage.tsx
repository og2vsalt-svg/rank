import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuickDropPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ url?: string; warn?: string; error?: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (list.length) setFiles(list);
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) setFiles(list);
  };

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setResult(null);
    try {
      const file = files[0];
      const res = await publishLocalFile(file, { caption: note || undefined });
      if (res.ok && res.id) {
        const urls = shareUrls(res.id);
        setResult({ url: urls.embed, warn: res.warn || undefined });
        try { await navigator.clipboard.writeText(urls.embed); } catch {}
      } else {
        setResult({ error: res.error || 'upload failed' });
      }
    } catch (e: any) {
      setResult({ error: e?.message || 'failed' });
    }
    setBusy(false);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">quick drop</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Drop. Share. Done.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
            Upload a local file directly to the share database. Soft size warnings only. Polished Discord embed on the link.
          </p>

          <div
            className={`mb-6 rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}
          >
            <p className="text-sm text-neutral-300 mb-4">Drag a file here or</p>
            <label className="inline-block px-6 py-2.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium cursor-pointer">
              choose file
              <input type="file" className="hidden" onChange={onChange} />
            </label>
            {files.length > 0 && (
              <p className="mt-4 text-xs text-neutral-400">{files[0].name} · {(files[0].size / 1024 / 1024).toFixed(1)} MB</p>
            )}
          </div>

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional quiet note"
            className="w-full mb-6 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy || !files.length}
            onClick={publish}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'publishing…' : 'publish share'}
          </motion.button>

          {result?.url && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 glass rounded-2xl p-4 text-left">
              <p className="text-xs text-neutral-400 mb-1">share link (copied)</p>
              <p className="text-sm text-white break-all">{result.url}</p>
              {result.warn && <p className="text-xs text-amber-300/80 mt-2">{result.warn}</p>}
            </motion.div>
          )}
          {result?.error && (
            <p className="mt-6 text-sm text-red-400">{result.error}</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
