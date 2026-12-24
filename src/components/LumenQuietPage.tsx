import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { Upload, Share2, AlertTriangle, FileText, X } from 'lucide-react';

interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
}

export default function LumenQuietPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [warning, setWarning] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const large = arr.filter(f => f.size > 50 * 1024 * 1024);
    if (large.length) {
      setWarning(`${large.length} file${large.length > 1 ? 's' : ''} over 50 MB — may feel slower on slower connections. No hard limits.`);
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
      })),
    ]);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const remove = (id: string) => setFiles(f => f.filter(x => x.id !== id));

  const share = () => {
    // In a real flow this would upload to Supabase public_shares + storage / Vercel Blob
    // and return a /s/{id} link that shelf.js serves with polished embeds.
    const id = Math.random().toString(36).slice(2, 10);
    navigate('share', id);
  };

  return (
    <div className="mesh min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-xs tracking-[0.2em] text-[#0A84FF] uppercase mb-3">Lumen Quiet</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Quiet multi-file berth
          </h1>
          <p className="mt-4 text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Drop local files into a calm, frosted surface. Soft size notes only — never hard limits. Shares ship with polished Discord embeds.
          </p>
        </motion.div>

        <motion.div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          animate={{ scale: dragging ? 1.015 : 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className={`glass rounded-3xl p-12 text-center border-2 border-dashed transition-colors ${dragging ? 'border-[#0A84FF]/60' : 'border-white/10'}`}
        >
          <Upload className="mx-auto mb-4 text-[#0A84FF]" size={36} />
          <p className="text-white font-medium mb-1">Drop files or click to browse</p>
          <p className="text-sm text-neutral-500">Any size. Soft warning above 50 MB.</p>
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
            {files.map(f => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className="glass flex items-center gap-3 px-4 py-3 rounded-2xl"
              >
                <FileText size={18} className="text-neutral-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-neutral-500">{formatSize(f.size)}</p>
                </div>
                <button onClick={() => remove(f.id)} className="text-neutral-500 hover:text-white p-1">
                  <X size={16} />
                </button>
              </motion.div>
            ))}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={share}
              className="w-full mt-6 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium flex items-center justify-center gap-2"
            >
              <Share2 size={16} />
              Share quietly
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
