import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PrismForgePage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [forging, setForging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [prisms, setPrisms] = useState<{ name: string; id: string; warn?: string; url: string; thumb?: string; size: number; hue: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [caption, setCaption] = useState('Prism Forge');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setForging(true);
    setError(null);
    setPrisms([]);
    setProgress(0);

    await addFiles(list, 'prismforge');

    const next: typeof prisms = [];
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(Math.round(((i + 0.35) / list.length) * 100));
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      const hue = Math.floor(Math.random() * 360);
      try {
        const pub = await publishLocalFile(file, {
          caption,
          cardTitle: file.name,
          color: `hsl(${hue}, 70%, 55%)`,
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          next.push({
            name: file.name,
            id: pub.id,
            warn: pub.warn || undefined,
            url: urls.embed,
            thumb,
            size: file.size,
            hue,
          });
        } else {
          setError(pub.error || 'prism failed');
        }
      } catch (e: any) {
        setError(e?.message || 'interrupted');
      }
      setProgress(Math.round(((i + 1) / list.length) * 100));
    }
    setPrisms(next);
    setForging(false);
    setProgress(100);
  }, [addFiles, caption]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-14"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">prism forge</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 leading-[1.05]">refract files.<br />share the spectrum.</h1>
          <p className="text-neutral-400 text-lg max-w-lg mx-auto">Multi-file spectrum board. Soft size warnings only. Polished Discord embeds on every link.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 max-w-md mx-auto"
        >
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="caption for the embeds"
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />
        </motion.div>

        <motion.div
          onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files) handleFiles(e.dataTransfer.files); }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          animate={{
            scale: dragging ? 1.02 : 1,
            borderColor: dragging ? '#0A84FF' : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="relative border-2 border-dashed rounded-3xl p-16 text-center bg-white/[0.025] backdrop-blur-2xl cursor-pointer mb-12"
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <AnimatePresence mode="wait">
            {forging ? (
              <motion.div key="forging" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-[#0A84FF]/30 border-t-[#0A84FF] animate-spin" />
                <p className="text-sm text-neutral-300">refracting… {progress}%</p>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden max-w-xs mx-auto">
                  <motion.div className="h-full bg-gradient-to-r from-[#0A84FF] via-[#AF52DE] to-[#FF9F0A]" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 80, damping: 20 }} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="w-16 h-16 mx-auto mb-5 rounded-3xl bg-gradient-to-br from-[#0A84FF]/20 to-[#AF52DE]/20 flex items-center justify-center text-[#0A84FF]">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M12 3l9 9-9 9-9-9 9-9z"/></svg>
                </div>
                <p className="text-xl font-medium mb-2">Drop files to refract</p>
                <p className="text-sm text-neutral-500">or click to browse · soft warnings only</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 text-center text-sm text-red-400">{error}</motion.p>
        )}

        <AnimatePresence>
          {prisms.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }}>
              <p className="text-sm text-neutral-400 mb-4">spectrum ready · Discord embeds live</p>
              <div className="columns-2 sm:columns-3 gap-4 space-y-4">
                {prisms.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="break-inside-avoid relative rounded-3xl overflow-hidden bg-white/[0.035] border border-white/[0.06] backdrop-blur-xl group"
                    style={{ minHeight: p.thumb ? undefined : 140 }}
                  >
                    {p.thumb ? (
                      <img src={p.thumb} alt="" className="w-full h-auto object-cover" />
                    ) : (
                      <div className="h-36 flex items-center justify-center text-neutral-500 text-xs">file</div>
                    )}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-black/40 flex items-end p-4">
                      <div className="w-full">
                        <p className="text-xs font-medium truncate">{p.name}</p>
                        <p className="text-[10px] text-neutral-300">{formatSize(p.size)}</p>
                        {p.warn && <p className="text-[10px] text-amber-300 mt-1">{p.warn}</p>}
                        <button
                          onClick={() => navigator.clipboard.writeText(p.url)}
                          className="mt-2 px-3 py-1 rounded-full text-[10px] font-medium text-white"
                          style={{ background: `hsl(${p.hue}, 70%, 50%)` }}
                        >
                          copy link
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="pt-8 text-center">
                <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white transition">← back</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
