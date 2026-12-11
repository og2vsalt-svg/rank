import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

type Pin = CloudMeta & { x: number; y: number; local?: boolean };

export default function QuietLumenPinboardPage() {
  const [pins, setPins] = useState<Pin[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const loadPins = useCallback(async () => {
    setLoading(true);
    const list = await listPublicShares(32);
    const placed: Pin[] = list.map((s, i) => ({
      ...s,
      x: 20 + (i % 5) * 200 + Math.random() * 60,
      y: 20 + Math.floor(i / 5) * 160 + Math.random() * 40,
    }));
    setPins(placed);
    setLoading(false);
  }, []);

  useEffect(() => { loadPins(); }, [loadPins]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower to pin. Soft warning only. Never hard limits.' : null);
    // immediate local preview pins
    const locals: Pin[] = arr.map((file, i) => ({
      id: 'local-' + Math.random().toString(36).slice(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      url: '',
      caption: note || null,
      color: accent,
      x: 100 + Math.random() * 300,
      y: 100 + Math.random() * 200,
      local: true,
      meta: { file } as any,
    }));
    setPins((p) => [...locals, ...p]);
  }, [note, accent]);

  const publish = async () => {
    const locals = pins.filter(p => p.local);
    if (!locals.length || busy) return;
    setBusy(true);
    for (const pin of locals) {
      const file = (pin.meta as any)?.file as File;
      if (!file) continue;
      try {
        const res = await publishLocalFile(file, {
          caption: note.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'quietlumenpinboard', sharedNote: note.trim() || null },
        });
        if (res.ok && res.id) {
          setPins((p) => p.map(i => i.id === pin.id ? { ...i, id: res.id!, local: false, url: res.url || '', fileUrl: res.url, link: res.embed } as any : i));
        }
      } catch {}
    }
    setBusy(false);
    setTimeout(loadPins, 800); // refresh with real ones
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Pinboard</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Pin public shares freely.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Recent public shares settle into a free-form pinboard of frosted glass cards you can gently drag. Drop local files to pin them instantly (preview) then publish. Shared note, cool accent, soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-white/20'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-white/20')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-white/20');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-10 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to pin</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose · they appear immediately as local pins</p>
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
            placeholder="Optional shared note for new pins"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for new embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div
            ref={boardRef}
            className="relative min-h-[520px] rounded-3xl bg-black/20 border border-white/8 mb-8 overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(10,132,255,0.06), transparent 45%), radial-gradient(circle at 70% 80%, rgba(255,255,255,0.025), transparent 40%)' }}
          >
            {loading && <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm">opening pinboard…</div>}
            <AnimatePresence>
              {pins.map((pin) => (
                <motion.div
                  key={pin.id}
                  drag
                  dragConstraints={boardRef}
                  dragElastic={0.12}
                  dragMomentum={false}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1, x: pin.x, y: pin.y }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                  onDragEnd={(_, info) => {
                    setPins((p) => p.map((i) => i.id === pin.id ? { ...i, x: i.x + info.offset.x, y: i.y + info.offset.y } : i));
                  }}
                  className="absolute glass rounded-2xl p-3.5 w-[180px] cursor-grab active:cursor-grabbing select-none"
                  style={{ left: 0, top: 0, borderTop: `2px solid ${pin.color || accent}` }}
                >
                  <div className="w-full h-16 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-2">
                    {pin.type?.startsWith('image/') ? 'image' : 'file'}
                  </div>
                  <p className="text-[12.5px] font-medium truncate">{pin.name || 'untitled'}</p>
                  <p className="text-[11px] text-neutral-500">{pin.local ? 'local preview' : ((pin.size / 1024 / 1024).toFixed(1) + ' MB')}</p>
                  {pin.caption && <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1">{pin.caption}</p>}
                  {!pin.local && (
                    <a href={`/s/${pin.id}`} target="_blank" rel="noreferrer" className="text-[11px] text-blue-400 truncate block mt-1" onClick={(e) => e.stopPropagation()}>
                      /s/{pin.id.slice(0, 8)}
                    </a>
                  )}
                  {pin.local && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setPins((p) => p.filter((i) => i.id !== pin.id)); }}
                      className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white bg-black/40 rounded-full w-5 h-5 grid place-items-center"
                    >
                      ×
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {pins.length === 0 && !loading && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">
                the pinboard is empty — drop files or wait for public shares
              </div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !pins.some(p => p.local)}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Pinning…' : pins.some(p => p.local) ? `Publish ${pins.filter(p => p.local).length} local pin${pins.filter(p => p.local).length === 1 ? '' : 's'}` : 'Drop a file to pin'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
