import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { Upload, Share2, AlertTriangle, FileText, X, Sparkles } from 'lucide-react';

interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  note: string;
}

export default function PrismSilkPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [warning, setWarning] = useState('');
  const [title, setTitle] = useState('Prism Silk Drop');
  const [caption, setCaption] = useState('');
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
      setWarning(`${large.length} file${large.length > 1 ? 's' : ''} over 40 MB — may feel slower. No hard limits, just a gentle note.`);
    } else {
      setWarning('');
    }
    setFiles(prev => [
      ...prev,
      ...arr.map(f => ({
        id: Math.random().toString(36).slice(2),
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        note: '',
      })),
    ]);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const remove = (id: string) => setFiles(f => f.filter(x => x.id !== id));
  const setNote = (id: string, note: string) => setFiles(f => f.map(x => x.id === id ? { ...x, note } : x));

  const share = () => {
    const id = Math.random().toString(36).slice(2, 10);
    navigate('share', id);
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
            <Sparkles size={14} />
            Prism Silk
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Silk-soft prism drop
          </h1>
          <p className="mt-4 text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Weave local files into a refined prism surface. Soft size notes only — never hard limits. Every share arrives with polished Discord embeds.
          </p>
        </motion.div>

        <div className="glass rounded-3xl p-6 mb-6 space-y-4">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Shared title"
            className="w-full bg-transparent text-white text-lg font-medium outline-none placeholder:text-neutral-500"
          />
          <textarea
            value={caption}
            onChange={e => setCaption(e.target.value)}
            placeholder="Optional silk caption for the embed…"
            rows={2}
            className="w-full bg-transparent text-sm text-neutral-300 outline-none resize-none placeholder:text-neutral-500"
          />
        </div>

        <motion.div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.018 : 1, borderColor: dragging ? 'rgba(191,90,242,0.55)' : 'rgba(255,255,255,0.1)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="glass rounded-3xl p-12 text-center border-2 border-dashed"
        >
          <Upload className="mx-auto mb-4 text-[#BF5AF2]" size={36} />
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

        {files.length > 0 && (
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
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 120, damping: 18 }}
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
                  value={f.note}
                  onChange={e => setNote(f.id, e.target.value)}
                  placeholder="Per-file silk note (optional)"
                  className="w-full bg-white/5 text-xs text-neutral-300 rounded-xl px-3 py-2 outline-none placeholder:text-neutral-600"
                />
              </motion.div>
            ))}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={share}
              className="w-full mt-6 py-3.5 bg-gradient-to-r from-[#BF5AF2] to-[#5AC8FA] text-white rounded-full text-sm font-medium flex items-center justify-center gap-2"
            >
              <Share2 size={16} />
              Weave & share
            </motion.button>
            <p className="text-center text-xs text-neutral-500 pt-2">
              Generates a /s/ link with polished Discord embeds. Upload to storage happens on the share endpoint.
            </p>
          </motion.div>
        )}

        <div className="mt-12 text-center">
          <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white">
            ← Back to vault
          </button>
        </div>
      </div>
    </div>
  );
}
