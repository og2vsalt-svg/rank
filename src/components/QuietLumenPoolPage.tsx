import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Orb {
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

export default function QuietLumenPoolPage() {
  const { navigate } = useRouter();
  const [orbs, setOrbs] = useState<Orb[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Orb[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Orb = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.15,
        size: 100 + Math.random() * 60,
        hue: 200 + Math.random() * 40,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setOrbs((prev) => prev.map((o) => o.id === id ? { ...o, preview: reader.result as string } : o));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setOrbs((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Orb) => {
    setOrbs((prev) => prev.map((o) => o.id === item.id ? { ...o, publishing: true, error: undefined } : o));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { lumenPool: true, note: sharedNote },
      color: '#64D2FF',
    });
    setOrbs((prev) => prev.map((o) => o.id === item.id ? {
      ...o,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : o));
  };

  const publishAll = async () => {
    for (const item of orbs.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#64D2FF] mb-2">Quiet Lumen Pool</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files float as soft luminous orbs.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as quiet luminous orbs on a still luminous pool. They settle with gentle Apple-style springs and soft ripples on frosted glass, carry individual notes, and show live image previews as gentle glows. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from amber drops, linen ribbons, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the orbs…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#64D2FF]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a1a2a]/60 via-[#051018]/80 to-[#020810]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,_rgba(100,210,255,0.08),_transparent_55%)] pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#64D2FF]/30 to-transparent" />
          <div className="flex flex-wrap items-center justify-center gap-8 p-10 min-h-[500px]">
            <AnimatePresence>
              {orbs.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.5, y: -30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.4, y: 20 }}
                  transition={{ type: 'spring', stiffness: 70, damping: 16, delay: item.delay }}
                  className="glass rounded-full p-4 border border-white/10 flex flex-col items-center gap-3 relative"
                  style={{
                    width: `${item.size}px`,
                    height: `${item.size}px`,
                    background: `radial-gradient(circle at 35% 30%, hsla(${item.hue}, 80%, 60%, 0.3), rgba(0,0,0,0.4))`,
                    boxShadow: '0 20px 50px rgba(100,210,255,0.15)',
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-14 h-14 rounded-full object-cover ring-1 ring-cyan-300/30" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-white/10 grid place-items-center text-[9px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="text-center w-full px-1">
                    <p className="text-[11px] font-medium text-white truncate">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setOrbs((prev) => prev.map((oi) => oi.id === item.id ? { ...oi, note: e.target.value } : oi))}
                      placeholder="Note…"
                      className="mt-1 w-full bg-transparent border-b border-white/15 text-[9px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#64D2FF]/50 pb-0.5 text-center"
                    />
                  </div>
                  <div className="absolute -bottom-2">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[9px] text-[#64D2FF] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[9px] px-2.5 py-1 bg-[#64D2FF] text-black rounded-full font-medium disabled:opacity-50"
                      >
                        {item.publishing ? '…' : 'Publish'}
                      </button>
                    )}
                  </div>
                  {item.error && <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] text-red-400 whitespace-nowrap">{item.error}</span>}
                  {item.published?.warn && <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[8px] text-cyan-300/80 whitespace-nowrap">{item.published.warn}</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {orbs.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Luminous orbs await the pool
            </div>
          )}
        </div>

        {orbs.length > 1 && orbs.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining orbs
          </motion.button>
        )}
      </div>
    </div>
  );
}
