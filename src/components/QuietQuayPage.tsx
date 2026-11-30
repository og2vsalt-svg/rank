import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Arrival = {
  file: File;
  id: string;
  status: 'waiting' | 'moving' | 'berthed' | 'missed';
  link?: string;
  error?: string;
  note: string;
  preview?: string;
};

export default function QuietQuayPage() {
  const { navigate } = useRouter();
  const [arrivals, setArrivals] = useState<Arrival[]>([]);
  const [harborNote, setHarborNote] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [moving, setMoving] = useState(false);
  const [soft, setSoft] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const land = useCallback((list: FileList | File[]) => {
    const files = Array.from(list);
    const total = files.reduce((s, f) => s + f.size, 0);
    setSoft(
      total > 48_000_000
        ? 'Substantial arrivals. The quay may pause a moment while they settle. Soft warning only — no hard limits.'
        : null
    );
    const next: Arrival[] = files.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'waiting',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setArrivals((prev) => [...prev, ...next]);
  }, []);

  const berth = async () => {
    if (!arrivals.length || moving) return;
    setMoving(true);
    for (const item of arrivals) {
      if (item.status === 'berthed') continue;
      setArrivals((prev) => prev.map((a) => (a.id === item.id ? { ...a, status: 'moving' } : a)));
      try {
        const caption =
          [harborNote.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quietquay', harborNote: harborNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setArrivals((prev) =>
          prev.map((a) =>
            a.id === item.id
              ? { ...a, status: res.ok ? 'berthed' : 'missed', link, error: res.error }
              : a
          )
        );
      } catch (err: any) {
        setArrivals((prev) =>
          prev.map((a) => (a.id === item.id ? { ...a, status: 'missed', error: err?.message || 'missed' } : a))
        );
      }
    }
    setMoving(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 72, damping: 21 }}
          className="glass rounded-[46px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div
            className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full blur-3xl pointer-events-none"
            style={{ background: `${accent}12` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>
            Quiet Quay
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Calm arrivals.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files onto a quiet quay. Shared harbor note, per-arrival captions, live previews.
            Soft size warnings only — never hard limits. Every share link carries a polished Discord embed.
            Human-crafted Apple-style spring motion on frosted glass.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('ring-2');
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2');
              if (e.dataTransfer.files.length) land(e.dataTransfer.files);
            }}
            onClick={() => input.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
            style={{ ['--tw-ring-color' as any]: `${accent}35` }}
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the quay</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={input}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && land(e.target.files)}
            />
          </div>

          <textarea
            value={harborNote}
            onChange={(e) => setHarborNote(e.target.value)}
            placeholder="Optional harbor note for the whole arrival"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/25 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-9 h-9 rounded-full cursor-pointer border-0"
            />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {soft && <p className="text-[13px] text-amber-300/80 mb-5">{soft}</p>}

          <AnimatePresence>
            {arrivals.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 190, damping: 23 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5"
              >
                <div className="flex items-center gap-4">
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">
                      file
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                    <p className="text-xs text-neutral-500">
                      {(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}
                    </p>
                    {item.link && (
                      <button
                        onClick={() => navigate('share', item.link!.split('/').pop() || '')}
                        className="text-xs truncate block mt-0.5 text-left"
                        style={{ color: accent }}
                      >
                        {item.link}
                      </button>
                    )}
                    {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                  </div>
                  <button
                    onClick={() => setArrivals((prev) => prev.filter((a) => a.id !== item.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    remove
                  </button>
                </div>
                <input
                  value={item.note}
                  onChange={(e) =>
                    setArrivals((prev) =>
                      prev.map((a) => (a.id === item.id ? { ...a, note: e.target.value } : a))
                    )
                  }
                  placeholder="Optional note for this arrival"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.004 }}
            onClick={berth}
            disabled={moving || !arrivals.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {moving
              ? 'Berthing…'
              : arrivals.length
                ? `Berth ${arrivals.length} file${arrivals.length === 1 ? '' : 's'}`
                : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
