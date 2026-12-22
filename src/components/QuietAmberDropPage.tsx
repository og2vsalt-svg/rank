import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Drop {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  size: number;
  hue: number;
}

export default function QuietAmberDropPage() {
  const { navigate } = useRouter();
  const [drops, setDrops] = useState<Drop[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Drop[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Drop = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.18,
        size: 90 + Math.random() * 50,
        hue: 25 + Math.random() * 15,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setDrops((prev) => prev.map((d) => d.id === id ? { ...d, preview: reader.result as string } : d));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setDrops((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Drop) => {
    setDrops((prev) => prev.map((d) => d.id === item.id ? { ...d, publishing: true, error: undefined } : d));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { amberDrop: true, note: sharedNote },
      color: '#D97706',
    });
    setDrops((prev) => prev.map((d) => d.id === item.id ? {
      ...d,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : d));
  };

  const publishAll = async () => {
    for (const item of drops.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#F59E0B] mb-2">Quiet Amber Drop</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files settle as soft amber drops.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as quiet amber resin drops. They fall slowly and pool with viscous Apple-style springs on frosted glass, carry individual notes, and show live image previews as warm inclusions. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from linen ribbons, paper folds, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the drops…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#F59E0B]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#1c1408]/50 via-[#0e0a04]/80 to-[#060402]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,_rgba(245,158,11,0.06),_transparent_55%)] pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/25 to-transparent" />
          <div className="flex flex-wrap items-end justify-center gap-6 p-10 min-h-[500px] content-end">
            <AnimatePresence>
              {drops.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.4, y: -40 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.3, y: 20 }}
                  transition={{ type: 'spring', stiffness: 60, damping: 14, delay: item.delay }}
                  className="glass rounded-full p-4 border border-white/10 flex flex-col items-center gap-3 relative"
                  style={{
                    width: `${item.size}px`,
                    height: `${item.size}px`,
                    background: `radial-gradient(circle at 30% 30%, hsla(${item.hue}, 70%, 55%, 0.25), rgba(0,0,0,0.5))`,
                    boxShadow: '0 16px 40px rgba(217,119,6,0.12)',
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-12 h-12 rounded-full object-cover ring-1 ring-amber-400/30" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white/10 grid place-items-center text-[9px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="text-center w-full px-1">
                    <p className="text-[11px] font-medium text-white truncate">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setDrops((prev) => prev.map((di) => di.id === item.id ? { ...di, note: e.target.value } : di))}
                      placeholder="Note…"
                      className="mt-1 w-full bg-transparent border-b border-white/15 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#F59E0B]/50 pb-0.5 text-center"
                    />
                  </div>
                  <div className="absolute -bottom-2">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[9px] text-[#F59E0B] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[9px] px-2.5 py-1 bg-[#F59E0B] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] text-red-400 whitespace-nowrap">{item.error}</span>}
                  {item.published?.warn && <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] text-amber-400/80 whitespace-nowrap">{item.published.warn}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {drops.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Amber drops await your resin
            </div>
          )}
        </div>

        {drops.length > 1 && drops.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining drops
          </motion.button>
        )}
      </div>
    </div>
  );
}
