import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface FileItem {
  file: File;
  color: string;
  preview: string | null;
  status: 'idle' | 'uploading' | 'done' | 'error';
  link: string | null;
  error: string | null;
}

const ACCENTS = ['#0A84FF', '#5AC8FA', '#30D158', '#FF9F0A', '#BF5AF2', '#FF375F', '#64D2FF', '#FFD60A'];

export default function AuroraPrismPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<FileItem[]>([]);
  const [caption, setCaption] = useState('');
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((files: FileList | File[]) => {
    const list = Array.from(files);
    const totalMb = list.reduce((s, f) => s + f.size, 0) / 1024 / 1024;
    setWarn(totalMb > 80 ? `Large batch (${totalMb.toFixed(1)} MB total) — may feel slow while uploading. No hard limits.` : null);
    const next: FileItem[] = list.map((f, i) => ({
      file: f,
      color: ACCENTS[i % ACCENTS.length],
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
      status: 'idle',
      link: null,
      error: null,
    }));
    setItems((prev) => [...prev, ...next]);
  }, []);

  const updateColor = (idx: number, color: string) => {
    setItems((prev) => prev.map((it, i) => i === idx ? { ...it, color } : it));
  };

  const publishAll = async () => {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.status === 'done' || it.status === 'uploading') continue;
      setItems((prev) => prev.map((p, idx) => idx === i ? { ...p, status: 'uploading', error: null } : p));
      try {
        const res = await publishLocalFile(it.file, {
          caption: caption.trim() || it.file.name,
          color: it.color,
          cardTitle: it.file.name,
          meta: { desk: 'auroraprism' },
        });
        if (res.ok && res.id) {
          setItems((prev) => prev.map((p, idx) => idx === i ? { ...p, status: 'done', link: shareUrls(res.id).app } : p));
        } else {
          setItems((prev) => prev.map((p, idx) => idx === i ? { ...p, status: 'error', error: res.error || 'failed' } : p));
        }
      } catch (e: any) {
        setItems((prev) => prev.map((p, idx) => idx === i ? { ...p, status: 'error', error: e.message || 'failed' } : p));
      }
    }
  };

  const totalSize = items.reduce((s, it) => s + it.file.size, 0);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[42px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.22em] text-[#BF5AF2] mb-3 uppercase">Aurora Prism</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Weave files in light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop several files. Each carries its own accent. Soft size warnings only. Polished Discord embeds on every link. Quiet Apple springs on frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.004 }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[32px] p-12 text-center mb-8 cursor-pointer hover:border-[#BF5AF2]/40 transition-all bg-black/10"
          >
            <p className="text-neutral-200 text-[16px] font-medium">Drop files here</p>
            <p className="text-neutral-500 text-sm mt-2">or click to choose several</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </motion.div>

          {items.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
              <p className="text-xs text-neutral-500 mb-3 text-center">{items.length} file{items.length > 1 ? 's' : ''} · {(totalSize / 1024 / 1024).toFixed(1)} MB total</p>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((it, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 bg-black/20 rounded-2xl p-3 border border-white/5"
                  >
                    {it.preview ? (
                      <img src={it.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl grid place-items-center text-xs font-medium text-white" style={{ background: it.color }}>
                        {(it.file.name || 'F').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-white truncate">{it.file.name}</p>
                      <p className="text-xs text-neutral-500">{(it.file.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                    <input
                      type="color"
                      value={it.color}
                      onChange={(e) => updateColor(idx, e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                      title="Accent"
                    />
                    {it.status === 'uploading' && <span className="text-xs text-[#5AC8FA]">…</span>}
                    {it.status === 'done' && it.link && (
                      <button onClick={() => navigate('share', it.link!.split('/').pop() || '')} className="text-xs text-[#30D158] underline-offset-2 hover:underline">open</button>
                    )}
                    {it.status === 'error' && <span className="text-xs text-red-400">!</span>}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared caption for all (optional)"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none"
          />

          {warn && (
            <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[13px] text-amber-300/90 mb-5 text-center">
              {warn}
            </motion.p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publishAll}
            disabled={items.length === 0 || items.some((it) => it.status === 'uploading')}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#BF5AF2] to-[#0A84FF]"
          >
            {items.some((it) => it.status === 'uploading') ? 'Weaving…' : 'Share prism'}
          </motion.button>

          <AnimatePresence>
            {items.some((it) => it.error) && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">
                Some files need another try.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
