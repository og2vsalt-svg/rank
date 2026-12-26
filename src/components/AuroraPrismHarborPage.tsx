import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { Upload, Share2, AlertTriangle, FileText, X, Sparkles, Copy, Check, Rainbow } from 'lucide-react';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

interface FileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  prism: string;
}

const PRISM_COLORS = ['#5AC8FA', '#BF5AF2', '#FF9F0A', '#30D158', '#FF375F', '#64D2FF'];

export default function AuroraPrismHarborPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [warning, setWarning] = useState('');
  const [title, setTitle] = useState('Aurora Prism Harbor');
  const [prismNote, setPrismNote] = useState('');
  const [accent, setAccent] = useState(PRISM_COLORS[0]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ id: string; url: string; embed: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const large = arr.filter(f => f.size > 40 * 1024 * 1024);
    if (large.length) {
      setWarning(`${large.length} file${large.length > 1 ? 's' : ''} over 40 MB — may feel slower to upload. No hard limits, just a gentle note.`);
    } else {
      setWarning('');
    }
    setFiles(prev => [
      ...prev,
      ...arr.map(f => ({
        id: Math.random().toString(36).slice(2),
        file: f,
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        prism: '',
      })),
    ]);
    setResult(null);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const remove = (id: string) => setFiles(f => f.filter(x => x.id !== id));
  const setPrism = (id: string, prism: string) => setFiles(f => f.map(x => x.id === id ? { ...x, prism } : x));

  const share = async () => {
    if (!files.length || uploading) return;
    setUploading(true);
    setWarning('');
    try {
      const primary = files[0];
      const prisms = files.map(f => ({ name: f.name, prism: f.prism })).filter(n => n.prism);
      const res = await publishLocalFile(primary.file, {
        caption: prismNote || undefined,
        cardTitle: title || primary.name,
        color: accent,
        meta: { prisms, source: 'aurora-prism-harbor', fileCount: files.length, aurora: true, prism: true },
      });
      if (res.ok && res.id && res.url) {
        setResult({
          id: res.id,
          url: res.url,
          embed: shareUrls(res.id).app,
        });
        if (res.warn) setWarning(res.warn);
      } else {
        setWarning(res.error || 'Upload failed. Try a smaller file or check connection.');
      }
    } catch (e: any) {
      setWarning(e?.message || 'Something went wrong during upload.');
    } finally {
      setUploading(false);
    }
  };

  const copyLink = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.embed);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mesh min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.22em] text-[#BF5AF2] uppercase mb-3">
            <Rainbow size={14} />
            Aurora Prism Harbor
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Spectrum light landings
          </h1>
          <p className="mt-4 text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Drop local files into a prism harbor under soft aurora light. Soft size notes only — never hard limits. Every share arrives with polished Discord embeds and staggered Apple springs.
          </p>
        </motion.div>

        <div className="glass rounded-3xl p-6 mb-6 space-y-4">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Harbor title"
            className="w-full bg-transparent text-white text-lg font-medium outline-none placeholder:text-neutral-500"
          />
          <textarea
            value={prismNote}
            onChange={e => setPrismNote(e.target.value)}
            placeholder="Shared prism note for the Discord embed…"
            rows={2}
            className="w-full bg-transparent text-sm text-neutral-300 outline-none resize-none placeholder:text-neutral-500"
          />
          <div className="flex items-center gap-3 pt-2">
            <span className="text-xs text-neutral-500">Accent</span>
            <div className="flex gap-2">
              {PRISM_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setAccent(c)}
                  className={`w-6 h-6 rounded-full border-2 transition ${accent === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <motion.div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.018 : 1, borderColor: dragging ? `${accent}88` : 'rgba(255,255,255,0.1)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="glass rounded-3xl p-12 text-center border-2 border-dashed"
        >
          <Upload className="mx-auto mb-4" size={36} style={{ color: accent }} />
          <p className="text-white font-medium mb-1">Drop files or browse</p>
          <p className="text-sm text-neutral-500">Any size. Soft warning above 40 MB.</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={e => e.target.files && addFiles(e.target.files)}
          />
          <button
            onClick={() => inputRef.current?.click()}
            className="mt-6 px-6 py-2.5 glass text-sm rounded-full hover:bg-white/10"
          >
            Choose files
          </button>
        </motion.div>

        <AnimatePresence>
          {warning && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 flex items-start gap-2 text-sm text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-2xl px-4 py-3"
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{warning}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {files.length > 0 && !result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-3"
          >
            {files.map((f, i) => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 18 }}
                className="glass px-4 py-3 rounded-2xl space-y-2"
              >
                <div className="flex items-center gap-3">
                  <FileText size={18} className="text-neutral-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{formatSize(f.size)}</p>
                  </div>
                  <button onClick={() => remove(f.id)} className="text-neutral-500 hover:text-white p-1">
                    <X size={16} />
                  </button>
                </div>
                <input
                  value={f.prism}
                  onChange={e => setPrism(f.id, e.target.value)}
                  placeholder="Per-file prism note (optional)"
                  className="w-full bg-white/5 text-xs text-neutral-300 rounded-xl px-3 py-2 outline-none placeholder:text-neutral-600"
                />
              </motion.div>
            ))}

            <motion.button
              whileHover={{ scale: uploading ? 1 : 1.02 }}
              whileTap={{ scale: uploading ? 1 : 0.98 }}
              onClick={share}
              disabled={uploading}
              className="w-full mt-6 py-3.5 text-white rounded-full text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background: `linear-gradient(to right, ${accent}, #BF5AF2)` }}
            >
              <Share2 size={16} />
              {uploading ? 'Uploading…' : 'Upload & share'}
            </motion.button>
            <p className="text-center text-xs text-neutral-500 pt-2">
              Uploads to the vault storage and public shares table. Link ships with polished Discord embeds.
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 glass rounded-3xl p-6 text-center"
            >
              <p className="text-sm mb-2" style={{ color: accent }}>Harbor ready</p>
              <p className="text-white font-medium mb-4">Your files are live with Discord embeds.</p>
              <div className="flex gap-3 justify-center">
                <a
                  href={result.embed}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 text-white rounded-full text-sm"
                  style={{ background: accent }}
                >
                  Open share
                </a>
                <button
                  onClick={copyLink}
                  className="px-5 py-2.5 glass rounded-full text-sm text-white flex items-center gap-2"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              </div>
              <p className="text-xs text-neutral-500 mt-4 break-all">{result.embed}</p>
              <button
                onClick={() => { setResult(null); setFiles([]); setPrismNote(''); setTitle('Aurora Prism Harbor'); }}
                className="mt-4 text-sm text-neutral-400 hover:text-white"
              >
                Share another
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 text-center">
          <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white">
            ← Back to vault
          </button>
        </div>
      </div>
    </div>
  );
}
