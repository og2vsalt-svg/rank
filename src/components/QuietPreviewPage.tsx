import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, AlertTriangle, Image as ImageIcon, FileText, Music, Video, File, Eye } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import { useVault } from './VaultContext';

export default function QuietPreviewPage() {
  const { addFiles } = useVault();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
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

  const remove = (i: number) => setFiles(prev => prev.filter((_, idx) => idx !== i));

  const primary = files[0];
  const previewTitle = title || primary?.name || 'Untitled share';
  const previewNote = note || 'A quiet file from rankvault.';

  const publish = async () => {
    if (!files.length) return;
    setPublishing(true);
    try {
      await addFiles(files as any);
      const res = await publishLocalFile(primary, {
        cardTitle: title || primary.name,
        caption: note,
        color: accent,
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

  const iconFor = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
    if (type.startsWith('video/')) return <Video className="w-5 h-5" />;
    if (type.startsWith('audio/')) return <Music className="w-5 h-5" />;
    if (type.includes('text') || type.includes('pdf')) return <FileText className="w-5 h-5" />;
    return <File className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="text-center space-y-3"
        >
          <p className="text-xs tracking-[0.2em] text-[#0A84FF] uppercase">Quiet Preview</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Compose the share</h1>
          <p className="text-neutral-400 text-lg">Drop local files, shape the card, preview the Discord embed, then publish. Soft size warnings only.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <motion.div
              onDragOver={e => e.preventDefault()}
              onDrop={onDrop}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              className="relative glass rounded-3xl border border-white/10 p-10 text-center cursor-pointer hover:border-[#0A84FF]/40 transition-colors"
              onClick={() => document.getElementById('preview-file')?.click()}
            >
              <Upload className="w-10 h-10 mx-auto mb-4 text-[#0A84FF]" />
              <p className="text-lg">Drop files or click to browse</p>
              <p className="text-sm text-neutral-500 mt-1">Images, video, audio, documents — anything. No hard limits.</p>
              <input id="preview-file" type="file" multiple className="hidden" onChange={onFile} />
            </motion.div>

            {warn && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-2 text-amber-400 text-sm bg-amber-400/10 rounded-xl px-4 py-3"
              >
                <AlertTriangle className="w-4 h-4" />
                {warn}
              </motion.div>
            )}

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                  {files.map((f, i) => (
                    <motion.div
                      key={i}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                      className="flex items-center gap-3 glass rounded-2xl px-4 py-3"
                    >
                      {iconFor(f.type)}
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm">{f.name}</p>
                        <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                      </div>
                      <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs">Remove</button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-4">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Card title"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50"
              />
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Quiet note for the embed"
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50 resize-none"
              />
              <div className="flex items-center gap-3">
                <label className="text-xs text-neutral-500">Accent</label>
                <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer" />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!files.length || publishing}
              onClick={publish}
              className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              {publishing ? 'Publishing…' : 'Publish & generate embed'}
            </motion.button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <Eye className="w-4 h-4" />
              Live Discord embed preview
            </div>
            <motion.div
              layout
              className="glass rounded-3xl overflow-hidden border border-white/10"
              style={{ borderTopColor: accent, borderTopWidth: 4 }}
            >
              <div className="p-5 space-y-3">
                <p className="text-xs text-neutral-500">rankvault</p>
                <h3 className="text-lg font-semibold leading-tight" style={{ color: accent }}>{previewTitle}</h3>
                <p className="text-sm text-neutral-300 leading-relaxed">{previewNote}</p>
                {primary && (
                  <p className="text-xs text-neutral-500 pt-2 border-t border-white/10">
                    {primary.name} · {(primary.size / 1024 / 1024).toFixed(1)} MB
                  </p>
                )}
              </div>
            </motion.div>
            <p className="text-xs text-neutral-500">The published link will carry polished Open Graph / Discord embeds automatically.</p>
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4 max-w-2xl mx-auto"
            >
              <p className="text-sm text-neutral-400">Share ready. Discord embeds ship automatically on this link.</p>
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
                <a href={result.embed} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#0A84FF] text-center rounded-full text-xs">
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
