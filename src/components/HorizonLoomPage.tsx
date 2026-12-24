import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, Image as ImageIcon } from 'lucide-react';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HorizonLoomPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<Array<{ id: string; name: string; size: number; type: string; url?: string; shareId?: string }>>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);

  const onDrop = useCallback(async (dropped: FileList | File[]) => {
    const list = Array.from(dropped);
    if (!list.length) return;
    setUploading(true);
    setWarn(null);
    for (const file of list) {
      if (file.size > 50 * 1024 * 1024) {
        setWarn('Large file detected — the browser may feel slower during upload. No hard limits.');
      }
      const res = await publishLocalFile(file, { caption: 'Woven on Horizon Loom', color: '#0A84FF' });
      if (res.ok && res.id) {
        setFiles((prev) => [
          ...prev,
          {
            id: res.id!,
            name: file.name,
            size: file.size,
            type: file.type,
            url: res.url,
            shareId: res.id,
          },
        ]);
      }
    }
    setUploading(false);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) onDrop(e.dataTransfer.files);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Horizon Loom</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Weave your files into a quiet horizon.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Drop local files to share them instantly. Each link carries polished Discord embeds. Soft size notes only.</p>
        </motion.div>

        <motion.div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          animate={{
            scale: dragging ? 1.02 : 1,
            borderColor: dragging ? '#0A84FF' : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="glass rounded-[42px] border-2 border-dashed p-12 text-center mb-10 cursor-pointer"
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && onDrop(e.target.files)}
          />
          <Upload className="mx-auto mb-4 text-[#0A84FF]" size={32} />
          <p className="text-lg font-medium text-white">Drop files here</p>
          <p className="text-sm text-neutral-500 mt-1">or click to browse · uploads to the vault</p>
          {uploading && <p className="text-xs text-[#0A84FF] mt-3">weaving…</p>}
          {warn && <p className="text-xs text-amber-400 mt-3">{warn}</p>}
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {files.map((f) => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                className="glass rounded-3xl p-5 border border-white/5"
              >
                <div className="flex items-center gap-3 mb-3">
                  {f.type.startsWith('image/') ? (
                    <ImageIcon size={20} className="text-[#0A84FF]" />
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-[#0A84FF]/20 grid place-items-center text-xs text-[#0A84FF]">
                      {f.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate text-white">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                </div>
                {f.shareId && (
                  <button
                    onClick={() => {
                      const urls = shareUrls(f.shareId!);
                      navigator.clipboard.writeText(urls.app);
                      navigate('share', f.shareId);
                    }}
                    className="w-full mt-2 flex items-center justify-center gap-2 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-xs text-neutral-300 transition"
                  >
                    <Share2 size={14} />
                    Share link (Discord-ready)
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {files.length === 0 && !uploading && (
          <p className="text-center text-neutral-600 text-sm mt-8">No threads yet. Drop something to begin weaving.</p>
        )}
      </div>
    </div>
  );
}
