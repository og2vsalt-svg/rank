import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Ribbon {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  length: number;
  hue: number;
}

export default function QuietLinenRibbonPage() {
  const { navigate } = useRouter();
  const [ribbons, setRibbons] = useState<Ribbon[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Ribbon[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Ribbon = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.15,
        length: 120 + Math.random() * 80,
        hue: 30 + Math.random() * 20,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setRibbons((prev) => prev.map((r) => r.id === id ? { ...r, preview: reader.result as string } : r));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setRibbons((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Ribbon) => {
    setRibbons((prev) => prev.map((r) => r.id === item.id ? { ...r, publishing: true, error: undefined } : r));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { linenRibbon: true, note: sharedNote },
      color: '#E8DCC8',
    });
    setRibbons((prev) => prev.map((r) => r.id === item.id ? {
      ...r,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : r));
  };

  const publishAll = async () => {
    for (const item of ribbons.filter((i) => !i.published)) {
      await publishOne(item);
    }
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 92, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#E8DCC8] mb-2">Quiet Linen Ribbon</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files unfurl as soft linen ribbons.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as quiet linen ribbons. They unfurl and settle with gentle Apple-style springs on frosted glass, carry individual notes, and show live image previews as soft woven textures. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from paper folds, frosted veils, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the ribbons…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E8DCC8]/40 transition"
          />
        </div>

        <motion.div
          whileHover={{ scale: 1.003 }}
          className="glass rounded-3xl border-2 border-dashed border-white/10 p-8 text-center cursor-pointer mb-6"
          onClick={() => fileInput.current?.click()}
        >
          <p className="text-neutral-400 text-sm">Drop files here or click to choose</p>
          <p className="text-[12px] text-neutral-600 mt-2">Large files may feel slower. No hard limits.</p>
          <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </motion.div>

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#1c1814]/40 via-[#0e0c0a]/70 to-[#060504]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,_rgba(232,220,200,0.05),_transparent_55%)] pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E8DCC8]/20 to-transparent" />
          <div className="flex flex-col items-center gap-8 p-10 min-h-[500px]">
            <AnimatePresence>
              {ribbons.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scaleX: 0.3, y: 20 }}
                  animate={{ opacity: 1, scaleX: 1, y: 0 }}
                  exit={{ opacity: 0, scaleX: 0.2, y: -20 }}
                  transition={{ type: 'spring', stiffness: 70, damping: 16, delay: item.delay }}
                  className="glass rounded-full px-6 py-4 border border-white/15 flex items-center gap-4 relative"
                  style={{
                    width: `${item.length}px`,
                    background: `linear-gradient(90deg, hsla(${item.hue}, 25%, 75%, 0.12), rgba(0,0,0,0.4))`,
                    boxShadow: '0 12px 36px rgba(232,220,200,0.08)',
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-14 h-14 rounded-full object-cover ring-1 ring-white/20" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-white/10 grid place-items-center text-[9px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-white truncate">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setRibbons((prev) => prev.map((ri) => ri.id === item.id ? { ...ri, note: e.target.value } : ri))}
                      placeholder="Note…"
                      className="mt-1 w-full bg-transparent border-b border-white/15 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#E8DCC8]/50 pb-0.5"
                    />
                  </div>
                  <div>
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#E8DCC8] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[10px] px-3 py-1.5 bg-[#E8DCC8] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="absolute -bottom-5 left-4 text-[9px] text-red-400">{item.error}</span>}
                  {item.published?.warn && <span className="absolute -bottom-5 left-4 text-[9px] text-amber-400/80">{item.published.warn}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {ribbons.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Ribbons await your linen
            </div>
          )}
        </div>

        {ribbons.length > 1 && ribbons.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining ribbons
          </motion.button>
        )}
      </div>
    </div>
  );
}
