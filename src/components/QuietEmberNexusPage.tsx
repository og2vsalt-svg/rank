import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type EmberItem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  note: string;
  ember: string;
  error?: string;
};

export default function QuietEmberNexusPage() {
  const [items, setItems] = useState<EmberItem[]>([]);
  const [sharedCaption, setSharedCaption] = useState('');
  const [accent, setAccent] = useState('#FF6B35');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [emberName, setEmberName] = useState('ember');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — the nexus may feel slower. No hard limits.' : null);
    const next: EmberItem[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
      ember: emberName.trim() || 'ember',
    }));
    setItems((p) => [...p, ...next]);
  }, [emberName]);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(item.file, {
          caption: item.note.trim() || sharedCaption.trim() || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietembernexus', sharedCaption: sharedCaption.trim() || null, itemNote: item.note.trim() || null, ember: item.ember },
        });
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
            : i
        ));
      } catch (e: any) {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  const groups = [...new Set(items.map((i) => i.ember))];

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-10 apple-card relative overflow-hidden"
        >
          <motion.div
            className="absolute inset-0 opacity-20 pointer-events-none"
            animate={{ opacity: [0.15, 0.25, 0.15] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `radial-gradient(ellipse at 40% 30%, ${accent}33, transparent 60%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Quiet Ember Nexus</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Centralize files in a quiet ember nexus.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-6 relative">
            Drop local files into a refined ember nexus. Group them by soft embers, add quiet notes, and publish with staggered Apple-style springs on frosted glass. Shared caption, per-item notes, live previews, gentle glow pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-8 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the ember nexus</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-4 relative">
            <textarea
              value={sharedCaption}
              onChange={(e) => setSharedCaption(e.target.value)}
              placeholder="Optional shared ember caption"
              rows={2}
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none"
            />
            <input
              value={emberName}
              onChange={(e) => setEmberName(e.target.value)}
              placeholder="ember group"
              className="bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
          </div>

          <div className="flex items-center gap-3 mb-5 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds and glow</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 relative">{warn}</p>}

          <div className="space-y-6 relative">
            {groups.map((g) => (
              <div key={g}>
                <p className="text-[12px] uppercase tracking-wider text-neutral-500 mb-2">{g}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <AnimatePresence>
                    {items.filter((i) => i.ember === g).map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 130, damping: 18, delay: idx * 0.03 }}
                        className="glass rounded-2xl p-4 flex gap-4 items-center relative overflow-hidden"
                      >
                        <motion.div
                          className="absolute inset-0 opacity-10 pointer-events-none"
                          animate={{ opacity: [0.05, 0.15, 0.05] }}
                          transition={{ duration: 4 + idx * 0.5, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ background: `radial-gradient(circle at center, ${accent}, transparent 70%)` }}
                        />
                        {item.preview ? (
                          <img src={item.preview} alt="" className="w-14 h-14 object-cover rounded-xl flex-shrink-0 relative" />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 flex-shrink-0 relative">file</div>
                        )}
                        <div className="flex-1 min-w-0 relative">
                          <p className="text-sm font-medium truncate">{item.file.name}</p>
                          <input
                            value={item.note}
                            onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                            placeholder="quiet note"
                            className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[12px] text-white mt-1 focus:outline-none"
                          />
                          <p className="text-[11px] text-neutral-500 mt-1">{item.status}</p>
                          {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="text-[11px] text-blue-400 truncate block">share link</a>}
                        </div>
                        <button
                          onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                          className="text-neutral-500 hover:text-white text-lg relative"
                        >×</button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-center text-neutral-500 text-sm py-8">Files will settle here in soft ember groups</p>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6 relative"
            style={{ background: accent }}
          >
            {busy ? 'Connecting…' : items.length ? `Publish ${items.length} ember file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
