import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenEchoCollectionPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<{ file: File; id: string; preview?: string; note: string; status: string }[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listPublicShares(32);
    setShares(list);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
      status: 'queued',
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
        await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'lumenechoccollection', sharedNote: sharedNote.trim() || null },
        });
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'done' } : i));
      } catch {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error' } : i));
      }
    }
    setBusy(false);
    setItems([]);
    load();
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Echo Collection</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Echoes gather.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-xl mx-auto leading-relaxed">
            Drop local files into a quiet collection that echoes recent public shares. Shared caption, living accent, staggered Apple spring lifts. Soft size warnings only — never hard limits. Polished Discord embeds on every published link.
          </p>
        </motion.div>

        <div className="glass rounded-[36px] p-6 md:p-8 mb-10 border border-white/5">
          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-14 text-center mb-6 cursor-pointer hover:border-[#BF5AF2]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to echo</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared echo caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Echo accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4">{warn}</p>}

          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 210, damping: 23 }}
                className="flex items-center gap-4 mb-3 p-3 glass rounded-xl"
              >
                {item.preview ? <img src={item.preview} alt="" className="w-12 h-12 rounded-lg object-cover" /> : <div className="w-12 h-12 rounded-lg bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">{item.status}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Echoing…' : items.length ? `Echo ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </div>

        {loading ? (
          <div className="text-center text-neutral-500 py-16">gathering echoes…</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {shares.map((s, i) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 20, delay: Math.min(i * 0.025, 0.4) }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-5 text-left border border-white/5 hover:border-white/15 transition"
                >
                  <p className="text-sm font-medium text-white truncate">{s.name || 'Untitled'}</p>
                  {s.caption && <p className="text-xs text-neutral-400 truncate mt-1">{s.caption}</p>}
                  <p className="text-[11px] text-neutral-500 mt-2">{(s.size / 1024 / 1024).toFixed(1)} MB · {s.type?.split('/')[0] || 'file'}</p>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
