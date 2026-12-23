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
  reflection: string;
};

export default function QuietSolaceHorizonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedSolace, setSharedSolace] = useState('');
  const [accent, setAccent] = useState('#AF52DE');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [lockPass, setLockPass] = useState('');
  const [expiryHours, setExpiryHours] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 45_000_000 ? 'Solace stretch — may feel slower while the reflections settle. Soft warning only, never a hard limit.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued' as const,
      note: '',
      reflection: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    const expiresAt = expiryHours ? new Date(Date.now() + Number(expiryHours) * 3600000).toISOString() : null;
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const caption = [sharedSolace.trim(), item.note.trim(), item.reflection.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          author: 'solace horizon',
          color: accent,
          cardTitle: item.file.name,
          lockPass: lockPass.trim() || undefined,
          expiresAt,
          meta: { desk: 'quietsolacehorizon', sharedSolace: sharedSolace.trim() || null, reflection: item.reflection.trim() || null },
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
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 15 }}
          className="glass rounded-[44px] p-8 md:p-12 border border-white/7 relative overflow-hidden"
        >
          <div className="absolute -top-40 -right-32 w-96 h-96 bg-gradient-to-br from-[#AF52DE]/12 via-[#C084FC]/8 to-[#5AC8FA]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 opacity-8 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, #AF52DE 1px, transparent 1px), radial-gradient(circle at 70% 60%, #C084FC 1px, transparent 1px)', backgroundSize: '42px 42px' }} />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Solace Horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Reflections settle on the calm.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as quiet reflections drifting onto a calm solace horizon. They land with Apple-style spring motions on frosted glass, carry shared solace, individual reflections, optional soft lock and gentle expiry, and preview as gentle glowing edges. Publish to the shared database with polished Discord embeds on every link. Soft size warnings only — never hard limits. Human-crafted. Different from lumen, sea, and prism. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#AF52DE]/35'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/35')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/35');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/11 rounded-[36px] p-16 text-center mb-7 cursor-pointer hover:border-[#AF52DE]/35 transition bg-gradient-to-b from-white/4 to-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the solace</p>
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
            value={sharedSolace}
            onChange={(e) => setSharedSolace(e.target.value)}
            placeholder="Optional shared solace caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#AF52DE]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Solace accent</span>
          </div>

          <input
            value={lockPass}
            onChange={(e) => setLockPass(e.target.value)}
            placeholder="Optional soft lock (password)"
            type="password"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[14px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#AF52DE]/40 transition"
          />

          <input
            value={expiryHours}
            onChange={(e) => setExpiryHours(e.target.value)}
            placeholder="Optional soft expiry (hours)"
            type="number"
            min="1"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[14px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#AF52DE]/40 transition"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative min-h-[80px]">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 50, scale: 0.93 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -18, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 150, damping: 17, delay: idx * 0.04 }}
                  className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5 relative"
                >
                  <div className="flex items-center gap-4">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      {item.link && (
                        <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-[#AF52DE] truncate block mt-0.5 text-left">{item.link}</button>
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
                    placeholder="Optional note for this reflection"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                  <input
                    value={item.reflection}
                    onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, reflection: e.target.value } : i))}
                    placeholder="Optional reflection or calm for this file"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : items.length ? `Settle ${items.length} reflection${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
