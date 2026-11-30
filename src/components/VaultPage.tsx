import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';

export default function VaultPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [warning, setWarning] = useState('');

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    handleFiles(dropped);
  }, []);

  const handleFiles = (newFiles: File[]) => {
    const large = newFiles.filter(f => f.size > 50 * 1024 * 1024);
    if (large.length) {
      setWarning(`${large.length} file(s) over 50MB — may be slow to upload or share.`);
    } else {
      setWarning('');
    }
    setFiles(prev => [...prev, ...newFiles]);
  };

  const upload = async () => {
    if (!files.length) return;
    setUploading(true);
    // Placeholder: real implementation would POST to /api/upload using Supabase + Blob
    // For now, generate local share-style links and navigate
    setTimeout(() => {
      const id = Math.random().toString(36).slice(2, 10);
      navigate('share', id);
      setUploading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Vault</h1>
          <p className="text-neutral-400 mt-1">Drop local files. Soft warnings only.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`glass rounded-3xl p-12 text-center border-2 border-dashed transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}
        >
          <p className="text-neutral-300">Drag files here or click to choose</p>
          <input type="file" multiple className="mt-4" onChange={(e) => handleFiles(Array.from(e.target.files || []))} />
        </div>

        {warning && <p className="text-amber-400 text-sm text-center">{warning}</p>}

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((f, i) => (
              <div key={i} className="glass rounded-2xl px-4 py-3 flex justify-between text-sm">
                <span className="truncate">{f.name}</span>
                <span className="text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
              </div>
            ))}
            <button
              onClick={upload}
              disabled={uploading}
              className="w-full mt-4 py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-50"
            >
              {uploading ? 'Sharing…' : 'Share files'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
