import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, AlertTriangle } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import { useVault } from './VaultContext';

export default function QuietLumenWhisperPage() {
  const { addFiles } = useVault();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files);
    if (list.length) {
      setFiles(prev => [...prev, ...list]);
      const big = list.find(f => f.size > 40 * 1024 * 1024);
      if (big) setWarn('Large file detected. Encoding and upload may feel slower. No hard limit.');
    }
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const list = Array.from(e.target.files);
      setFiles(prev => [...prev, ...list]);
      const big = list.find(f => f.size > 40 * 1024 * 1024);
      if (big) setWarn('Large file detected. Encoding and upload may feel slower. No hard limit.');
    }
  };

  const publish = async () => {
    if (!files.length) return;
    setPublishing(true);
    try {
      await addFiles(files as any);
      const primary = files[0];
      const res = await publishLocalFile(primary, {
        cardTitle: title || primary.name,
        caption: note || 'Whispered quietly',
        color: '#AF52DE',
        meta: { whisper: true },
      });
      if (res.ok && res.id && res.embed) {
        setResult({ id: res.id, embed: res.embed, warn: res.warn });
        setFiles([]);
        setTitle('');
        setNote('');
      } else {
        alert(res.error || 'Publish failed');
      }
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="text-center space-y-3"
        >
          <p className="text-xs tracking-[0.2em] text-[#AF52DE] uppercase">Quiet Lumen Whisper</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Whisper Drop</h1>
          <p className="text-neutral-400 text-lg">Drop local files softly. Gentle Apple-style springs. Soft size warnings only. Polished Discord embeds.</p>
        </motion.div>

        <motion.div
          onDragOver={e => e.preventDefault()}
          onDrop={onDrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative glass rounded-3xl border border-white/10 p-10 text-center cursor-pointer hover:border-[#AF52DE]/30 transition-colors"
          onClick={() => document.getElementById('whisper-input')?.click()}
        >
          <Upload className="w-10 h-10 mx-auto mb-4 text-[#AF52DE]/80" />
          <p className="text-lg">Drop files here or click to browse</p>
          <p className="text-sm text-neutral-500 mt-1">Quietly. No hard limits.</p>
          <input id="whisper-input" type="file" multiple className="hidden" onChange={onFile} />
        </motion.div>

        {warn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-amber-400 text-sm bg-amber-400/10 rounded-xl px-4 py-3"
          >
            <AlertTriangle className="w-4 h-4" />
            {warn}
          </motion.div>
        )}

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              {files.map((f, i) => (
                <div key={i} className="text-sm text-neutral-300 truncate">
                  {f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Whisper title (optional)"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#AF52DE]/40"
          />
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Quiet whisper for the embed"
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#AF52DE]/40 resize-none"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          disabled={!files.length || publishing}
          onClick={publish}
          className="w-full py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          {publishing ? 'Whispering…' : 'Whisper & Generate Embed'}
        </motion.button>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4"
            >
              <p className="text-sm text-neutral-400">Whisper ready. Discord embeds ship automatically on this link.</p>
              <div className="flex items-center gap-2 bg-black/40 rounded-xl px-3 py-2 text-xs font-mono break-all">
                {result.embed}
              </div>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(result.embed)}
                  className="flex-1 py-2 bg-white/10 rounded-full text-xs"
                >
                  Copy Link
                </button>
                <a href={result.embed} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#AF52DE] text-center rounded-full text-xs">
                  Open
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
