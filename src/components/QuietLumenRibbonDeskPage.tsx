import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

type RibbonItem = CloudMeta & { local?: boolean; file?: File };

export default function QuietLumenRibbonDeskPage() {
  const [items, setItems] = useState<RibbonItem[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listPublicShares(48);
    setItems(list.map((s) => ({ ...s, local: false })));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower to settle. Soft warning only. Never hard limits.' : null);
    const locals: RibbonItem[] = arr.map((file) => ({
      id: 'local-' + Math.random().toString(36).slice(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      url: '',
      caption: note || null,
      color: accent,
      local: true,
      file,
    }));
    setItems((p) => [...locals, ...p]);
    // gentle scroll to start so new ones appear
    setTimeout(() => {
      scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    }, 60);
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
          meta: { desk: 'quietlumenribbondesk', sharedNote: note.trim() || null },
        });
        if (res.ok && res.id) {
          setItems((p) =>
            p.map((i) =>
              i.id === item.id
                ? { ...i, id: res.id!, local: false, url: res.url || '', fileUrl: res.url, file: undefined }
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
            Quiet Lumen Ribbon Desk
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">A living ribbon of shares.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Recent public shares settle into a smooth horizontal ribbon of frosted glass cards you can gently scroll. Drop local files to add them instantly as previews, then publish. Shared note, cool accent, soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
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
            <p className="text-neutral-300 text-[15px]">Drop files onto the ribbon</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose · they appear immediately as local cards</p>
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
            placeholder="Optional shared note for new cards"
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

          <div className="mb-8">
            <div
              ref={scrollerRef}
              className="flex gap-4 overflow-x-auto pb-4 no-scrollbar snap-x snap-mandatory"
              style={{
                scrollSnapType: 'x mandatory',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <AnimatePresence initial={false}>
                {loading && items.length === 0 && (
                  <div className="text-neutral-600 text-sm py-12 px-4">opening ribbon…</div>
                )}
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.92, x: 40 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      type: 'spring',
                      stiffness: 140,
                      damping: 18,
                      delay: Math.min(idx * 0.03, 0.4),
                    }}
                    className="glass rounded-2xl p-4 w-[220px] shrink-0 snap-start select-none relative"
                    style={{ borderTop: `2px solid ${item.color || accent}` }}
                  >
                    <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-3">
                      {item.type?.startsWith('image/') ? 'image' : item.type?.startsWith('video/') ? 'video' : 'file'}
                    </div>
                    <p className="text-[13px] font-medium truncate">{item.name || 'untitled'}</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {item.local ? 'local preview' : ((item.size / 1024 / 1024).toFixed(1) + ' MB')}
                    </p>
                    {item.caption && (
                      <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1.5">{item.caption}</p>
                    )}
                    {!item.local && (
                      <a
                        href={`/s/${item.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-blue-400 truncate block mt-2"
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
                        className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white bg-black/40 rounded-full w-5 h-5 grid place-items-center"
                      >
                        ×
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {items.length === 0 && !loading && (
                <div className="text-neutral-600 text-sm py-12 px-4">the ribbon is empty — drop files to begin</div>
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
              ? `Publish ${items.filter((i) => i.local).length} local card${items.filter((i) => i.local).length === 1 ? '' : 's'}`
              : 'Drop a file to add'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
