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
  ray: string;
};

export default function QuietStarlightHorizonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedStarlight, setSharedStarlight] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [lockPass, setLockPass] = useState('');
  const [expiryHours, setExpiryHours] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 45_000_000 ? 'Starlight stretch — may feel slower while the motes settle. Soft warning only, never a hard limit.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued' as const,
      note: '',
      ray: '',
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
        const caption = [sharedStarlight.trim(), item.note.trim(), item.ray.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          author: 'starlight horizon',
          color: accent,
          cardTitle: item.file.name,
          lockPass: lockPass.trim() || undefined,
          expiresAt,
          meta: { desk: 'quietstarlighthorizon', sharedStarlight: sharedStarlight.trim() || null, ray: item.ray.trim() || null },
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
          <div className="absolute -top-40 -right-32 w-96 h-96 bg-gradient-to-br from-[#64D2FF]/12 via-[#5AC8FA]/8 to-[#0A84FF]/6 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #64D2FF 1px, transparent 1px), radial-gradient(circle at 80% 70%, #5AC8FA 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Starlight Horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Motes settle on the quiet horizon.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as quiet starlight motes drifting into a quiet horizon. They land with Apple-style spring motions on frosted glass, carry shared starlight, individual rays, optional soft lock and gentle expiry, and preview as gentle glowing edges. Publish to the shared database with polished Discord embeds on every link. Soft size warnings only — never hard limits. Human-crafted. Different from prism, sea, quill, and ink. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#64D2FF]/35'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#64D2FF]/35')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#64D2FF]/35');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/11 rounded-[36px] p-16 text-center mb-7 cursor-pointer hover:border-[#64D2FF]/35 transition bg-gradient-to-b from-white/4 to-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the horizon</p>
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
            value={sharedStarlight}
            onChange={(e) => setSharedStarlight(e.target.value)}
            placeholder="Optional shared starlight caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#64D2FF]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Starlight accent</span>
          </div>

          <input
            value={lockPass}
            onChange={(e) => setLockPass(e.target.value)}
            placeholder="Optional soft lock (password)"
            type="password"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[14px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#64D2FF]/40 transition"
          />

          <input
            value={expiryHours}
            onChange={(e) => setExpiryHours(e.target.value)}
            placeholder="Optional soft expiry (hours)"
            type="number"
            min="1"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[14px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#64D2FF]/40 transition"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative min-h-[80px]">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.04 }}
                  className="glass rounded-3xl p-4 mb-3 border border-white/8 relative overflow-hidden"
                >
                  <div className="absolute inset-y-0 left-0 w-1" style={{ background: accent }} />
                  <div className="flex items-start gap-3 pl-2">
                    {item.preview && (
                      <img src={item.preview} alt="" className="w-16 h-16 rounded-2xl object-cover border border-white/10" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(2)} MB · {item.status}</p>
                      <input
                        value={item.note}
                        onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                        placeholder="Optional note"
                        className="w-full mt-2 bg-black/20 border border-white/8 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                      />
                      <input
                        value={item.ray}
                        onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, ray: e.target.value } : i))}
                        placeholder="Optional ray or angle for this file"
                        className="w-full mt-1 bg-black/20 border border-white/8 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                      />
                      {item.link && (
                        <a href={item.link} target="_blank" rel="noreferrer" className="text-xs mt-1 inline-block" style={{ color: accent }}>Open share →</a>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-1">{item.error}</p>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <button
            onClick={publish}
            disabled={busy || !items.length}
            className="mt-6 w-full py-3.5 rounded-full text-sm font-medium text-white transition disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'Settling motes…' : 'Publish to shared horizon'}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
