import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type PrismItem = {
  file: File;
  id: string;
  preview?: string;
  accent: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

const PRISM = ['#0A84FF', '#FF375F', '#30D158', '#FF9F0A', '#BF5AF2', '#64D2FF'];

export default function QuietPrismVaultPage() {
  const [items, setItems] = useState<PrismItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);

  const onFiles = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 45_000_000 ? 'Chunky prism vault. Uploads may feel slower. No hard limits.' : null);
    const newcomers: PrismItem[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      accent: PRISM[i % PRISM.length],
      status: 'queued',
    }));
    setItems((prev) => [...newcomers, ...prev]);
  }, []);

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const setItemAccent = (id: string, accent: string) => {
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, accent } : i));
  };

  const publishVault = async () => {
    if (!items.length) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(item.file, {
          caption: sharedNote.trim() || item.file.name,
          color: item.accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietprismvault', kind: 'prism' },
        });
        setItems((prev) => prev.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed || undefined, error: res.error }
            : i
        ));
      } catch (e: any) {
        setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, status: 'error', error: e?.message || 'failed' } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 shadow-2xl"
        >
          <p className="text-[13px] font-medium tracking-wide mb-1 text-[#0A84FF]">Quiet Prism Vault</p>
          <h1 className="text-[40px] font-semibold tracking-tight mb-3">Prism vault.</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed mb-10 max-w-2xl">
            Drop local files into a living prism vault. Each settles with its own accent color and spring motion on frosted glass. Shared note optional. Publish to the database. Every link ships with a polished Discord embed. Soft size warnings only. No hard limits. Apple-style springs. All prior desks remain fully intact.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-white/20'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-white/20')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-white/20');
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/15 rounded-3xl p-14 text-center mb-8 transition hover:border-white/25 bg-black/10"
          >
            <p className="text-neutral-300 mb-5">Drop files into the prism vault or</p>
            <label className="inline-block px-7 py-3 rounded-full bg-white/10 hover:bg-white/15 cursor-pointer text-sm font-medium transition">
              choose files
              <input type="file" multiple className="hidden" onChange={(e) => e.target.files && onFiles(e.target.files)} />
            </label>
          </div>

          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Shared vault note (optional)"
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-white/25 transition"
          />

          {warn && <p className="text-[13px] text-amber-300/90 mb-6">{warn}</p>}

          <AnimatePresence mode="popLayout">
            {items.length > 0 && (
              <motion.div layout className="space-y-3 mb-8">
                {items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 130, damping: 18, delay: index * 0.025 }}
                    className="glass rounded-2xl p-4 flex items-center gap-4"
                  >
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 truncate block">{item.link}</a>}
                      {item.error && <p className="text-xs text-red-400">{item.error}</p>}
                    </div>
                    <input
                      type="color"
                      value={item.accent}
                      onChange={(e) => setItemAccent(item.id, e.target.value)}
                      className="w-8 h-8 rounded-full cursor-pointer border-0 bg-transparent shrink-0"
                      title="prism accent"
                    />
                    <button onClick={() => remove(item.id)} className="text-xs text-neutral-500 hover:text-white shrink-0">remove</button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishVault}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-lg bg-[#0A84FF]"
          >
            {busy ? 'Vaulting…' : `Publish prism vault (${items.length || 0})`}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
