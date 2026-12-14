import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Fruit = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietOrchardPage() {
  const { navigate } = useRouter();
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [groveNote, setGroveNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const plant = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large files may take a moment in the browser. No hard limits.' : null);
    const next: Fruit[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setFruits((p) => [...p, ...next]);
  }, []);

  const harvest = async () => {
    if (!fruits.length || busy) return;
    setBusy(true);
    for (const fruit of fruits) {
      if (fruit.status === 'done') continue;
      setFruits((p) => p.map((f) => f.id === fruit.id ? { ...f, status: 'uploading' } : f));
      try {
        const caption = [groveNote.trim(), fruit.note.trim()].filter(Boolean).join(' · ') || fruit.file.name;
        const res = await publishLocalFile(fruit.file, {
          caption,
          color: '#34C759',
          cardTitle: fruit.file.name,
          meta: { desk: 'quietorchard' },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setFruits((p) => p.map((f) =>
          f.id === fruit.id
            ? { ...f, status: res.ok ? 'done' : 'error', link, error: res.error }
            : f
        ));
      } catch (e: any) {
        setFruits((p) => p.map((f) => f.id === fruit.id ? { ...f, status: 'error', error: e.message } : f));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#34C759] mb-2">Quiet Orchard</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Plant your files.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Drop local files into a living orchard of frosted glass. Each settles with a soft Apple-style spring, then grows into a shareable link with polished Discord embeds. Soft size warnings only.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#34C759]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#34C759]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#34C759]/40');
              if (e.dataTransfer.files.length) plant(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to plant</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse your grove</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && plant(e.target.files)}
            />
          </div>

          <textarea
            value={groveNote}
            onChange={(e) => setGroveNote(e.target.value)}
            placeholder="Optional grove note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <AnimatePresence>
              {fruits.map((fruit, i) => (
                <motion.div
                  key={fruit.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22, delay: i * 0.04 }}
                  className="glass rounded-2xl p-4 border border-white/5 apple-card"
                >
                  <div className="flex items-center gap-3 mb-3">
                    {fruit.preview ? (
                      <img src={fruit.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{fruit.file.name}</p>
                      <p className="text-xs text-neutral-500">{(fruit.file.size / 1024 / 1024).toFixed(1)} MB · {fruit.status}</p>
                    </div>
                  </div>
                  <input
                    value={fruit.note}
                    onChange={(e) => setFruits((p) => p.map((f) => f.id === fruit.id ? { ...f, note: e.target.value } : f))}
                    placeholder="Quiet note for this one"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 mb-2"
                  />
                  {fruit.link && (
                    <button onClick={() => navigate('share', fruit.link!.split('/').pop() || '')} className="text-xs text-[#34C759] truncate block text-left">{fruit.link}</button>
                  )}
                  {fruit.error && <p className="text-xs text-red-400">{fruit.error}</p>}
                  <button
                    onClick={() => setFruits((p) => p.filter((f) => f.id !== fruit.id))}
                    className="text-xs text-neutral-500 hover:text-white mt-2"
                  >
                    uproot
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={harvest}
            disabled={busy || !fruits.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#34C759]"
          >
            {busy ? 'Harvesting…' : fruits.length ? `Publish ${fruits.length} to the grove` : 'Plant a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
