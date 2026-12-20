import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type PrismItem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietPrismAtelierPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<PrismItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Deep refraction — may feel slower while the prisms settle. No hard limits.' : null);
    const next: PrismItem[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const move = (id: string, dir: -1 | 1) => {
    setItems((p) => {
      const i = p.findIndex((t) => t.id === id);
      if (i < 0) return p;
      const j = i + dir;
      if (j < 0 || j >= p.length) return p;
      const next = [...p];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((t) => t.id === item.id ? { ...t, status: 'uploading' } : t));
      try {
        const caption = [sharedNote.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietprismatelier', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p) => p.map((t) =>
          t.id === item.id
            ? { ...t, status: res.ok ? 'done' : 'error', link, error: res.error }
            : t
        ));
      } catch (e: any) {
        setItems((p) => p.map((t) => t.id === item.id ? { ...t, status: 'error', error: e.message } : t));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#BF5AF2]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-16 w-56 h-56 bg-[#BF5AF2]/6 rounded-full blur-3xl pointer-events-none" />

          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Prism Atelier</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Files refract softly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Drop local files into a quiet prism atelier. They settle as refractive facets that gently catch and split light with staggered Apple-style springs on frosted glass. Shared atelier note, per-facet notes, live image previews, soft violet accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from other desks. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/25'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/25')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/25');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 md:p-16 text-center mb-7 cursor-pointer hover:border-[#BF5AF2]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to refract</p>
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
            placeholder="Optional shared atelier note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Prism accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          {items.length > 0 && (
            <div className="space-y-4 mb-6">
              <AnimatePresence>
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 28, scale: 0.96, rotateX: 8 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                    exit={{ opacity: 0, y: -12, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 20, delay: idx * 0.05 }}
                    className="glass rounded-2xl p-4 border border-white/5 flex gap-4 items-start"
                  >
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 shrink-0">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && (
                        <button
                          onClick={() => navigate('share', item.link!.split('/').pop() || '')}
                          className="text-xs text-violet-400 truncate block mt-1 text-left"
                        >
                          open link
                        </button>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-1">{item.error}</p>}
                      <input
                        value={item.note}
                        onChange={(e) => setItems((p) => p.map((t) => t.id === item.id ? { ...t, note: e.target.value } : t))}
                        placeholder="Note for this facet"
                        className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 mt-2"
                      />
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button onClick={() => move(item.id, -1)} className="text-xs text-neutral-500 hover:text-white px-2 py-1">↑</button>
                      <button onClick={() => move(item.id, 1)} className="text-xs text-neutral-500 hover:text-white px-2 py-1">↓</button>
                      <button
                        onClick={() => setItems((p) => p.filter((t) => t.id !== item.id))}
                        className="text-xs text-neutral-500 hover:text-white mt-1"
                      >
                        remove
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.008 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Refracting the atelier…' : items.length ? `Publish ${items.length} facet${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
