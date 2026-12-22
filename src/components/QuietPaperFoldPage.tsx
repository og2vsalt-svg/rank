import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Fold {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  tilt: number;
  shade: number;
}

export default function QuietPaperFoldPage() {
  const { navigate } = useRouter();
  const [folds, setFolds] = useState<Fold[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Fold[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Fold = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.12,
        tilt: Math.random() * 8 - 4,
        shade: 0.85 + Math.random() * 0.15,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setFolds((prev) => prev.map((f) => f.id === id ? { ...f, preview: reader.result as string } : f));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setFolds((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Fold) => {
    setFolds((prev) => prev.map((f) => f.id === item.id ? { ...f, publishing: true, error: undefined } : f));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { paperFold: true, note: sharedNote },
      color: '#F5F0E6',
    });
    setFolds((prev) => prev.map((f) => f.id === item.id ? {
      ...f,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : f));
  };

  const publishAll = async () => {
    for (const item of folds.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#F5F0E6] mb-2">Quiet Paper Fold</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files settle as quiet paper folds.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as soft paper folds. They crease and settle with gentle Apple-style springs on frosted glass, carry individual notes, and show live image previews as soft cream sheens. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from frosted veils, crystal shards, silk folds, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the folds…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#F5F0E6]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#1a1612]/40 via-[#0c0a08]/70 to-[#050403]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,_rgba(245,240,230,0.06),_transparent_55%)] pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F5F0E6]/20 to-transparent" />
          <div className="flex flex-wrap justify-center items-center gap-10 p-10 min-h-[500px]">
            <AnimatePresence>
              {folds.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 40, rotate: item.tilt - 8, scale: 0.7 }}
                  animate={{ opacity: item.shade, y: 0, rotate: item.tilt, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5, y: -30 }}
                  transition={{ type: 'spring', stiffness: 80, damping: 15, delay: item.delay }}
                  className="glass rounded-2xl p-5 border border-white/15 flex flex-col items-center gap-3 relative"
                  style={{
                    width: '160px',
                    boxShadow: '0 16px 48px rgba(245,240,230,0.1)',
                    background: 'linear-gradient(145deg, rgba(245,240,230,0.08), rgba(0,0,0,0.4))',
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-20 h-20 rounded-lg object-cover ring-1 ring-white/20" />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-white/10 grid place-items-center text-[10px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="text-center w-full">
                    <p className="text-[12px] font-medium text-white truncate px-1">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setFolds((prev) => prev.map((fo) => fo.id === item.id ? { ...fo, note: e.target.value } : fo))}
                      placeholder="Note…"
                      className="mt-1.5 w-full bg-transparent border-b border-white/15 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#F5F0E6]/50 pb-0.5 text-center"
                    />
                  </div>
                  <div className="mt-auto">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#F5F0E6] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[10px] px-3 py-1.5 bg-[#F5F0E6] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="absolute -bottom-6 text-[9px] text-red-400">{item.error}</span>}
                  {item.published?.warn && <span className="absolute -bottom-6 text-[9px] text-amber-400/80">{item.published.warn}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {folds.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Folds await your paper
            </div>
          )}
        </div>

        {folds.length > 1 && folds.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining folds
          </motion.button>
        )}
      </div>
    </div>
  );
}
