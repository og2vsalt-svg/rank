import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, Hexagon } from 'lucide-react';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PrismDeskPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<Array<{ id: string; name: string; size: number; type: string; url?: string; shareId?: string; accent?: string }>>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [accent, setAccent] = useState('#0A84FF');

  const colors = ['#0A84FF', '#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#AF52DE', '#FF2D55'];

  const onDrop = useCallback(async (dropped: FileList | File[]) => {
    const list = Array.from(dropped);
    if (!list.length) return;
    setUploading(true);
    setWarn(null);
    for (const file of list) {
      if (file.size > 40 * 1024 * 1024) {
        setWarn('Large file detected — the browser may feel slower during upload. No hard limits.');
      }
      const res = await publishLocalFile(file, { caption: `Refracted through Prism Desk · accent ${accent}`, color: accent });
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
            accent,
          },
        ]);
      }
    }
    setUploading(false);
  }, [accent]);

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
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Prism Desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Refract files through a quiet prism.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Drop local files to share them with spectrum accents. Each link carries polished Discord embeds. Soft size notes only — never hard limits.</p>
        </motion.div>

        <div className="flex justify-center gap-2 mb-8">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setAccent(c)}
              className={`w-8 h-8 rounded-full border-2 transition ${accent === c ? 'border-white scale-110' : 'border-transparent'}`}
              style={{ background: c }}
            />
          ))}
        </div>

        <motion.div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          animate={{
            scale: dragging ? 1.02 : 1,
            borderColor: dragging ? accent : 'rgba(255,255,255,0.08)',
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
          <Hexagon className="mx-auto mb-4" size={32} style={{ color: accent }} />
          <p className="text-lg font-medium text-white">Drop files here</p>
          <p className="text-sm text-neutral-500 mt-1">or click to browse · uploads to the vault with {accent} accent</p>
          {uploading && <p className="text-xs mt-3" style={{ color: accent }}>refracting…</p>}
          {warn && <p className="text-xs text-amber-400 mt-3">{warn}</p>}
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {files.map((f) => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95, rotate: -2 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                className="glass rounded-3xl p-5 border border-white/5"
                style={{ borderColor: `${f.accent}33` }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-xl grid place-items-center text-xs" style={{ background: `${f.accent}20`, color: f.accent }}>
                    {f.name.slice(0, 1).toUpperCase()}
                  </div>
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
          <p className="text-center text-neutral-600 text-sm mt-8">No refractions yet. Drop something to begin.</p>
        )}
      </div>
    </div>
  );
}
