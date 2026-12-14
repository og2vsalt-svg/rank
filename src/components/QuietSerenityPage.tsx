import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  layer: number;
};

export default function QuietSerenityPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower as the layers settle. No hard limits.' : null);
    const next: Item[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      layer: i % 5,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const caption = [sharedNote.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietserenity', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
      } catch (e: any) {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/6 relative overflow-hidden"
        >
          <motion.div
            className="absolute -top-40 -right-40 w-[28rem] h-[28rem] rounded-full blur-3xl pointer-events-none"
            style={{ background: `${accent}22` }}
            animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative">
            <p className="text-xs tracking-[0.2em] text-[#64D2FF] uppercase mb-3">quiet serenity</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-tight">
              Soft layers.<br />Quiet shares.
            </h1>
            <p className="mt-4 text-neutral-400 leading-relaxed">
              Drop local files. They settle as gentle frosted layers that float and breathe with Apple-style springs. Shape a collection note, then publish. Soft size warnings only. Polished Discord embeds on every link.
            </p>

            <div
              onDragOver={(e) => { e.preventDefault(); }}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
              onClick={() => inputRef.current?.click()}
              className="mt-8 border border-dashed border-white/15 rounded-3xl p-10 text-center cursor-pointer hover:border-white/30 transition-colors"
            >
              <p className="text-sm text-neutral-300">Drop files or click to choose</p>
              <p className="text-xs text-neutral-500 mt-1">No hard limits — large files may feel slower</p>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && addFiles(e.target.files)}
              />
            </div>

            {warn && (
              <p className="mt-4 text-xs text-amber-300/80 text-center">{warn}</p>
            )}

            <div className="mt-6 space-y-3">
              <input
                value={sharedNote}
                onChange={(e) => setSharedNote(e.target.value)}
                placeholder="Collection note (optional)"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-white/20"
              />
              <div className="flex items-center gap-3">
                <label className="text-xs text-neutral-400">Accent</label>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-10 h-8 rounded-lg bg-transparent border-0"
                />
              </div>
            </div>

            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.03 }}
                  className="mt-4 glass rounded-2xl p-4 flex gap-4 items-start border border-white/5"
                  style={{ marginLeft: item.layer * 6 }}
                >
                  {item.preview && (
                    <img src={item.preview} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{item.file.name}</p>
                    <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                      placeholder="Quiet note"
                      className="mt-2 w-full bg-transparent text-xs text-neutral-300 outline-none placeholder:text-neutral-600"
                    />
                    {item.link && (
                      <a href={item.link} className="mt-2 inline-block text-xs text-[#64D2FF] hover:underline">
                        {item.link}
                      </a>
                    )}
                    {item.error && <p className="mt-1 text-xs text-red-400">{item.error}</p>}
                  </div>
                  <span className="text-xs text-neutral-500 shrink-0">
                    {item.status === 'uploading' ? '…' : item.status === 'done' ? '✓' : item.status === 'error' ? '!' : ''}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>

            {items.length > 0 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={publish}
                disabled={busy}
                className="mt-8 w-full py-3.5 rounded-full text-sm font-medium text-black"
                style={{ background: accent }}
              >
                {busy ? 'Settling…' : 'Publish quietly'}
              </motion.button>
            )}

            <div className="mt-8 text-center">
              <button onClick={() => navigate('')} className="text-xs text-neutral-500 hover:text-neutral-300">
                ← back
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
