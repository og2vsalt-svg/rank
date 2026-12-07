import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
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

export default function VelvetRibbonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [title, setTitle] = useState('Velvet Ribbon');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large files may feel slower. Soft warning only — no hard limits.' : null);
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
        const caption = [title.trim(), sharedNote.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: '#8B5CF6',
          cardTitle: `${title} — ${item.file.name}`,
          meta: { desk: 'velvet-ribbon', order: items.findIndex((x) => x.id === item.id) },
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
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-25 pointer-events-none bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-transparent" />
          <div className="relative">
            <p className="text-[13px] font-medium tracking-wide text-violet-300 mb-2">Velvet Ribbon</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Unroll a soft sequential ribbon of files.</h1>
            <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
              Drop local files, reorder with quiet springs, add a note to each step, share a title and caption. Polished Discord embeds on every link. Soft size warnings only. Apple-style glass and motion.
            </p>

            <div
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-violet-400/40'); }}
              onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-violet-400/40')}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('ring-2', 'ring-violet-400/40');
                if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
              }}
              onClick={() => inputRef.current?.click()}
              className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
            >
              <p className="text-neutral-300 text-[15px]">Drop files to unroll the ribbon</p>
              <p className="text-neutral-500 text-sm mt-1">or click to browse · drag to reorder</p>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && addFiles(e.target.files)}
              />
            </div>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition"
            />
            <textarea
              value={sharedNote}
              onChange={(e) => setSharedNote(e.target.value)}
              placeholder="Optional shared note"
              rows={2}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
            />

            {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

            <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-3 mb-5">
              <AnimatePresence>
                {items.map((item) => (
                  <Reorder.Item key={item.id} value={item} className="cursor-grab active:cursor-grabbing">
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                      className="glass rounded-2xl p-4 flex flex-col gap-3 border border-white/5"
                    >
                      <div className="flex items-center gap-4">
                        {item.preview ? (
                          <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-violet-300">file</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                          <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                          {item.link && (
                            <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs truncate block mt-0.5 text-left text-violet-300">{item.link}</button>
                          )}
                          {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                        </div>
                        <button
                          onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                          className="text-xs text-neutral-500 hover:text-white px-2"
                        >
                          remove
                        </button>
                      </div>
                      <input
                        value={item.note}
                        onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                        placeholder="Optional note for this step"
                        className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                      />
                    </motion.div>
                  </Reorder.Item>
                ))}
              </AnimatePresence>
            </Reorder.Group>

            <motion.button
              whileTap={{ scale: 0.985 }}
              whileHover={{ scale: 1.005 }}
              onClick={publish}
              disabled={busy || !items.length}
              className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-gradient-to-r from-violet-500 to-fuchsia-500"
            >
              {busy ? 'Unrolling…' : items.length ? `Share ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
