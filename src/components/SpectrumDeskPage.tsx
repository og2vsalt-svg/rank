import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';

export default function SpectrumDeskPage() {
  const { files, addFiles } = useVault();
  const { navigate } = useRouter();
  const [spectrumFiles, setSpectrumFiles] = useState(files.filter(f => !f.public).slice(0, 12));
  const [dragging, setDragging] = useState<string | null>(null);
  const [hueOffset, setHueOffset] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setHueOffset(h => (h + 0.3) % 360), 80);
    return () => clearInterval(id);
  }, []);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) {
      const res = await addFiles(e.dataTransfer.files, 'spectrum');
      if (res.ok && res.ids) {
        setTimeout(() => setSpectrumFiles(prev => [...prev, ...files.filter(f => res.ids!.includes(f.id))]), 100);
      }
    }
  };

  const getHue = (i: number, type: string) => {
    const base = type.startsWith('image') ? 200 : type.startsWith('video') ? 280 : type.startsWith('audio') ? 40 : 120;
    return (base + i * 18 + hueOffset) % 360;
  };

  return (
    <div className="min-h-screen mesh text-white">
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-xs tracking-[0.2em] text-[#0A84FF] uppercase mb-3">spectrum desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Light through the vault</h1>
          <p className="mt-3 text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Arrange drops along a living spectrum. Soft springs, frosted glass, no hard limits — only a quiet note when something is heavy.
          </p>
        </motion.div>

        <motion.div
          ref={containerRef}
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2.5rem] p-8 md:p-12 min-h-[420px] relative overflow-hidden cursor-pointer border border-white/10"
          whileHover={{ scale: 1.005 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && addFiles(e.target.files, 'spectrum')} />
          <div className="absolute inset-0 opacity-40 pointer-events-none"
               style={{
                 background: `linear-gradient(135deg, hsl(${hueOffset} 70% 50% / 0.15), transparent 40%, hsl(${(hueOffset+120)%360} 60% 40% / 0.12))`
               }} />

          <div className="relative flex flex-wrap gap-4 justify-center items-end min-h-[340px]">
            <AnimatePresence>
              {spectrumFiles.map((f, i) => {
                const hue = getHue(i, f.type);
                return (
                  <motion.div
                    key={f.id}
                    layout
                    initial={{ opacity: 0, y: 40, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.03 }}
                    drag
                    dragConstraints={containerRef}
                    onDragStart={() => setDragging(f.id)}
                    onDragEnd={() => setDragging(null)}
                    className={`glass rounded-2xl p-4 w-36 text-center cursor-grab active:cursor-grabbing ${dragging === f.id ? 'z-20 shadow-2xl' : ''}`}
                    style={{
                      background: `linear-gradient(180deg, hsla(${hue}, 70%, 55%, 0.25), rgba(255,255,255,0.04))`,
                      borderColor: `hsla(${hue}, 80%, 60%, 0.35)`
                    }}
                  >
                    <div className="w-10 h-10 mx-auto mb-2 rounded-full" style={{ background: `hsl(${hue} 80% 60%)` }} />
                    <p className="text-xs font-medium truncate">{f.name}</p>
                    <p className="text-[10px] text-neutral-500 mt-1">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {spectrumFiles.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">
              drop files or click to begin the spectrum
            </div>
          )}
        </motion.div>

        <div className="mt-8 flex justify-center gap-3">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('')}
            className="px-6 py-2.5 glass rounded-full text-sm"
          >
            back to vault
          </motion.button>
        </div>
      </div>
    </div>
  );
}
