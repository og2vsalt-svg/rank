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
};

export default function QuietPrismHavenPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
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
          meta: { desk: 'quietprismhaven', source: 'prism' },
        });
        if (res.ok && res.embed) {
          setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'done', link: res.embed } : i));
        } else {
          setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: res.error || 'failed' } : i));
        }
      } catch (e: any) {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white relative overflow-hidden">
      <Navbar />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-cyan-400/8 rounded-full blur-3xl" />
      </div>

      <main className="relative max-w-2xl mx-auto px-5 pt-28 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-semibold tracking-tight mb-2">Quiet Prism Haven</h1>
          <p className="text-neutral-400 text-[15px] leading-relaxed">
            Drop local files into a refined prism haven. They settle as refractive crystal panels that gently shift and catch light with staggered Apple-style springs on frosted glass. Shared prism note, per-panel notes, live image previews, soft violet accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <div
          className="glass rounded-3xl p-6 mb-6 border border-white/10 cursor-pointer transition-all"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-violet-400/40'); }}
          onDragLeave={(e) => e.currentTarget.classList.remove('border-violet-400/40')}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('border-violet-400/40');
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-white/5 grid place-items-center text-violet-300 text-xl">◇</div>
            <p className="text-[15px] font-medium">Drop files or click to select</p>
            <p className="text-xs text-neutral-500 mt-1">No hard limits. Large files may feel slower.</p>
          </div>
        </div>

        <textarea
          value={sharedNote}
          onChange={(e) => setSharedNote(e.target.value)}
          placeholder="Optional shared prism note"
          rows={2}
          className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-violet-400/40 transition resize-none"
        />

        <div className="flex items-center gap-3 mb-6">
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0 bg-transparent" />
          <span className="text-[13px] text-neutral-500">Prism accent</span>
        </div>

        {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

        <AnimatePresence>
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.94, rotateX: 8 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 160, damping: 20, delay: idx * 0.05 }}
              className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5 relative overflow-hidden"
            >
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                animate={{ opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 5 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ background: `linear-gradient(135deg, ${accent}12, transparent 50%, ${accent}08)` }}
              />
              <div className="flex items-center gap-4 relative z-10">
                {item.preview ? (
                  <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">panel</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                  {item.link && (
                    <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-violet-400 truncate block mt-0.5 text-left hover:underline">
                      {item.link}
                    </button>
                  )}
                  {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                </div>
              </div>
              <input
                value={item.note}
                onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                placeholder="Panel note"
                className="bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 relative z-10"
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {items.length > 0 && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={publish}
            disabled={busy}
            className="w-full mt-4 py-3.5 rounded-2xl bg-white text-black font-medium text-[15px] disabled:opacity-50 transition"
          >
            {busy ? 'Publishing…' : 'Publish to haven'}
          </motion.button>
        )}
      </main>
    </div>
  );
}
