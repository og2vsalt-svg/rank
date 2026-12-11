import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

type WallItem = CloudMeta & { local?: boolean; file?: File; rot?: number };

export default function QuietLumenPolaroidWallPage() {
  const [items, setItems] = useState<WallItem[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listPublicShares(36);
    setItems(list.map((s) => ({ ...s, local: false, rot: (Math.random() - 0.5) * 8 })));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower to settle. Soft warning only. Never hard limits.' : null);
    const locals: WallItem[] = arr.map((file) => ({
      id: 'local-' + Math.random().toString(36).slice(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      url: '',
      caption: note || null,
      color: accent,
      local: true,
      file,
      rot: (Math.random() - 0.5) * 12,
    }));
    setItems((p) => [...locals, ...p]);
  }, [note, accent]);

  const publish = async () => {
    const locals = items.filter((i) => i.local && i.file);
    if (!locals.length || busy) return;
    setBusy(true);
    for (const item of locals) {
      if (!item.file) continue;
      try {
        const res = await publishLocalFile(item.file, {
          caption: note.trim() || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietlumenpolaroidwall', sharedNote: note.trim() || null },
        });
        if (res.ok && res.id) {
          setItems((p) =>
            p.map((i) =>
              i.id === item.id
                ? { ...i, id: res.id!, local: false, url: res.url || '', fileUrl: res.url, file: undefined, rot: (Math.random() - 0.5) * 8 }
                : i
            )
          );
        }
      } catch {}
    }
    setBusy(false);
    setTimeout(load, 900);
  };

  const removeLocal = (id: string) => {
    setItems((p) => p.filter((i) => i.id !== id));
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>
            Quiet Lumen Polaroid Wall
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">A wall of quiet polaroids.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Recent public shares settle into a free-form wall of slightly rotated polaroid cards with soft Apple-style springs. Drop local files to pin them instantly as previews, then publish. Shared note, cool accent, soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('ring-2', 'ring-white/20');
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-white/20')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-white/20');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-10 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the wall</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose · they appear immediately as local polaroids</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional shared note for new polaroids"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-9 h-9 rounded-full cursor-pointer border-0"
            />
            <span className="text-[13px] text-neutral-500">Accent for new embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="mb-8 relative min-h-[320px]">
            <div className="flex flex-wrap gap-6 justify-center">
              <AnimatePresence initial={false}>
                {loading && items.length === 0 && (
                  <div className="text-neutral-600 text-sm py-12">opening wall…</div>
                )}
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.85, rotate: item.rot || 0 }}
                    animate={{ opacity: 1, scale: 1, rotate: item.rot || 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      type: 'spring',
                      stiffness: 120,
                      damping: 16,
                      delay: Math.min(idx * 0.04, 0.5),
                    }}
                    whileHover={{ scale: 1.04, zIndex: 10, rotate: 0 }}
                    className="glass rounded-xl p-3 w-[200px] select-none relative bg-white/5"
                    style={{ borderTop: `3px solid ${item.color || accent}` }}
                  >
                    <div className="w-full h-28 rounded-lg bg-black/30 grid place-items-center text-[11px] text-neutral-500 mb-2">
                      {item.type?.startsWith('image/') ? 'image' : item.type?.startsWith('video/') ? 'video' : 'file'}
                    </div>
                    <p className="text-[12px] font-medium truncate text-center">{item.name || 'untitled'}</p>
                    <p className="text-[10px] text-neutral-500 mt-0.5 text-center">
                      {item.local ? 'local preview' : ((item.size / 1024 / 1024).toFixed(1) + ' MB')}
                    </p>
                    {item.caption && (
                      <p className="text-[10px] text-neutral-400 line-clamp-2 mt-1 text-center">{item.caption}</p>
                    )}
                    {!item.local && (
                      <a
                        href={`/s/${item.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-blue-400 truncate block mt-1 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        /s/{item.id.slice(0, 8)}
                      </a>
                    )}
                    {item.local && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeLocal(item.id);
                        }}
                        className="absolute -top-2 -right-2 text-[10px] text-neutral-500 hover:text-white bg-black/60 rounded-full w-5 h-5 grid place-items-center"
                      >
                        ×
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {items.length === 0 && !loading && (
                <div className="text-neutral-600 text-sm py-12">the wall is empty — drop files to begin</div>
              )}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !items.some((i) => i.local)}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy
              ? 'Publishing…'
              : items.some((i) => i.local)
              ? `Publish ${items.filter((i) => i.local).length} local polaroid${items.filter((i) => i.local).length === 1 ? '' : 's'}`
              : 'Drop a file to add'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
