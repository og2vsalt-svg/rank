import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Wisp = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietBreezePage() {
  const { navigate } = useRouter();
  const [wisps, setWisps] = useState<Wisp[]>([]);
  const [collectionTitle, setCollectionTitle] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while the breeze carries them. No hard limits.' : null);
    const next: Wisp[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setWisps((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!wisps.length || busy) return;
    setBusy(true);
    for (const wisp of wisps) {
      if (wisp.status === 'done') continue;
      setWisps((p) => p.map((w) => w.id === wisp.id ? { ...w, status: 'uploading' } : w));
      try {
        const caption = [collectionTitle.trim(), wisp.note.trim()].filter(Boolean).join(' · ') || wisp.file.name;
        const res = await publishLocalFile(wisp.file, {
          caption,
          color: accent,
          cardTitle: wisp.file.name,
          meta: { desk: 'quietbreeze', collectionTitle: collectionTitle.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setWisps((p) => p.map((w) =>
          w.id === wisp.id
            ? { ...w, status: res.ok ? 'done' : 'error', link, error: res.error }
            : w
        ));
      } catch (e: any) {
        setWisps((p) => p.map((w) => w.id === wisp.id ? { ...w, status: 'error', error: e.message } : w));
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
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#64D2FF]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Breeze</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Gentle current.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a quiet breeze. They settle as light wisps of frosted glass that softly sway and drift with Apple-style springs. Shape a collection title, add quiet notes to each, then publish. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#64D2FF]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#64D2FF]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#64D2FF]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-[#64D2FF]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the breeze</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <input
            value={collectionTitle}
            onChange={(e) => setCollectionTitle(e.target.value)}
            placeholder="Optional breeze collection title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#64D2FF]/40 transition"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Breeze accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="grid gap-3 mb-6">
            <AnimatePresence>
              {wisps.map((wisp, idx) => (
                <motion.div
                  key={wisp.id}
                  layout
                  initial={{ opacity: 0, x: 20, rotate: 1 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ type: 'spring', stiffness: 170, damping: 21, delay: idx * 0.03 }}
                  className="glass rounded-2xl p-4 flex flex-col gap-3 border border-white/5"
                >
                  <div className="flex items-center gap-4">
                    {wisp.preview ? (
                      <img src={wisp.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">wisp</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{wisp.file.name}</p>
                      <p className="text-xs text-neutral-500">{(wisp.file.size / 1024 / 1024).toFixed(1)} MB · {wisp.status}</p>
                      {wisp.link && (
                        <button onClick={() => navigate('share', wisp.link!.split('/').pop() || '')} className="text-xs text-[#64D2FF] truncate block mt-0.5 text-left">{wisp.link}</button>
                      )}
                      {wisp.error && <p className="text-xs text-red-400 mt-0.5">{wisp.error}</p>}
                    </div>
                    <button
                      onClick={() => setWisps((p) => p.filter((w) => w.id !== wisp.id))}
                      className="text-xs text-neutral-500 hover:text-white px-2"
                    >
                      remove
                    </button>
                  </div>
                  <input
                    value={wisp.note}
                    onChange={(e) => setWisps((p) => p.map((w) => w.id === wisp.id ? { ...w, note: e.target.value } : w))}
                    placeholder="Optional note for this wisp"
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
            disabled={busy || !wisps.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Carrying…' : wisps.length ? `Carry ${wisps.length} wisp${wisps.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
