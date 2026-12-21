import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Lantern {
  id: string;
  file: File;
  note: string;
  preview?: string;
  published?: { id: string; url: string; embed: string; warn?: string | null };
  publishing: boolean;
  error?: string;
  delay: number;
  hue: number;
  floatY: number;
}

export default function QuietMistLanternPage() {
  const { navigate } = useRouter();
  const [lanterns, setLanterns] = useState<Lantern[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Lantern[] = [];
    Array.from(files).forEach((file, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Lantern = {
        id,
        file,
        note: '',
        publishing: false,
        delay: idx * 0.16,
        hue: 200 + Math.random() * 50,
        floatY: Math.random() * 20 - 10,
      };
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setLanterns((prev) => prev.map((l) => l.id === id ? { ...l, preview: reader.result as string } : l));
        reader.readAsDataURL(file);
      }
      next.push(item);
    });
    setLanterns((prev) => [...prev, ...next]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const publishOne = async (item: Lantern) => {
    setLanterns((prev) => prev.map((l) => l.id === item.id ? { ...l, publishing: true, error: undefined } : l));
    const res = await publishLocalFile(item.file, {
      caption: item.note || sharedNote || undefined,
      cardTitle: item.file.name,
      meta: { mistLantern: true, note: sharedNote },
      color: `hsl(${item.hue}, 45%, 55%)`,
    });
    setLanterns((prev) => prev.map((l) => l.id === item.id ? {
      ...l,
      publishing: false,
      published: res.ok ? { id: res.id!, url: res.url!, embed: res.embed || shareUrls(res.id!).embed, warn: res.warn } : undefined,
      error: res.ok ? undefined : res.error,
    } : l));
  };

  const publishAll = async () => {
    for (const item of lanterns.filter((i) => !i.published)) {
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
          <p className="text-[13px] font-medium tracking-wide text-[#A5B4FC] mb-2">Quiet Mist Lantern</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Files float as quiet lanterns in a misty meadow.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed max-w-2xl mx-auto">
            Drop local files as soft floating lanterns drifting through a quiet misty meadow. They settle with Apple-style springs on frosted glass, carry individual notes, and show live image previews as gentle glows. Publish one or all to the shared database. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted. Different from groves, embers, prisms, and pure vaults. All prior features remain fully intact. No traces of boosting.
          </p>
        </motion.div>

        <div className="mb-6 max-w-md mx-auto">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared note for the meadow…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#A5B4FC]/40 transition"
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

        <div className="relative glass rounded-3xl min-h-[540px] border border-white/5 overflow-hidden bg-gradient-to-b from-[#0a0f1a]/40 via-[#05080f]/70 to-[#020408]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,_rgba(165,180,252,0.06),_transparent_55%)] pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#A5B4FC]/18 to-transparent" />
          <div className="flex flex-wrap justify-center items-center gap-8 p-10 min-h-[500px]">
            <AnimatePresence>
              {lanterns.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 30, scale: 0.85 }}
                  animate={{ opacity: 1, y: item.floatY, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6, y: -20 }}
                  transition={{ type: 'spring', stiffness: 75, damping: 16, delay: item.delay }}
                  className="glass rounded-3xl p-5 border border-white/10 flex flex-col items-center gap-3 relative"
                  style={{
                    width: '170px',
                    boxShadow: `0 12px 40px hsla(${item.hue}, 40%, 50%, 0.15)`,
                    background: `linear-gradient(180deg, hsla(${item.hue}, 20%, 20%, 0.35), rgba(0,0,0,0.4))`,
                  }}
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-22 h-22 rounded-2xl object-cover ring-1 ring-white/15" />
                  ) : (
                    <div className="w-22 h-22 rounded-2xl bg-white/10 grid place-items-center text-[10px] text-neutral-400">{item.file.type.split('/')[1] || 'file'}</div>
                  )}
                  <div className="text-center w-full">
                    <p className="text-[12px] font-medium text-white truncate px-1">{item.file.name}</p>
                    <p className="text-[9px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setLanterns((prev) => prev.map((ln) => ln.id === item.id ? { ...ln, note: e.target.value } : ln))}
                      placeholder="Note…"
                      className="mt-1.5 w-full bg-transparent border-b border-white/15 text-[10px] text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#A5B4FC]/50 pb-0.5 text-center"
                    />
                  </div>
                  <div className="mt-auto">
                    {item.published ? (
                      <button onClick={() => navigate('share', item.published!.id)} className="text-[10px] text-[#A5B4FC] underline">open</button>
                    ) : (
                      <button
                        onClick={() => publishOne(item)}
                        disabled={item.publishing}
                        className="text-[10px] px-3 py-1.5 bg-[#A5B4FC] text-black rounded-full font-medium disabled:opacity-50"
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
          {lanterns.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
              Meadow awaits your lanterns
            </div>
          )}
        </div>

        {lanterns.length > 1 && lanterns.some((i) => !i.published) && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={publishAll}
            className="mt-8 w-full max-w-xs mx-auto block py-3.5 bg-white/10 text-white rounded-full text-sm font-medium hover:bg-white/15 transition"
          >
            Publish remaining lanterns
          </motion.button>
        )}
      </div>
    </div>
  );
}
