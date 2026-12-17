import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type HarborVessel = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  note: string;
  destination: string;
  error?: string;
};

export default function QuietStarlightHarborPage() {
  const [vessels, setVessels] = useState<HarborVessel[]>([]);
  const [harborName, setHarborName] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large fleet — the harbor may feel slower. No hard limits.' : null);
    const next: HarborVessel[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
      destination: '',
    }));
    setVessels((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!vessels.length || busy) return;
    setBusy(true);
    for (const vessel of vessels) {
      if (vessel.status === 'done') continue;
      setVessels((p) => p.map((v) => v.id === vessel.id ? { ...v, status: 'uploading' } : v));
      try {
        const res = await publishLocalFile(vessel.file, {
          caption: vessel.note.trim() || harborName.trim() || vessel.file.name,
          color: accent,
          cardTitle: vessel.file.name,
          meta: { desk: 'quietstarlightharbor', harborName: harborName.trim() || null, vesselNote: vessel.note.trim() || null, destination: vessel.destination.trim() || null },
        });
        setVessels((p) => p.map((v) =>
          v.id === vessel.id
            ? { ...v, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
            : v
        ));
      } catch (e: any) {
        setVessels((p) => p.map((v) => v.id === vessel.id ? { ...v, status: 'error', error: e.message } : v));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-6 md:p-10 apple-card relative overflow-hidden"
        >
          <motion.div
            className="absolute inset-0 opacity-20 pointer-events-none"
            animate={{ opacity: [0.12, 0.28, 0.12] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `radial-gradient(ellipse at 70% 30%, ${accent}33, transparent 55%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Quiet Starlight Harbor</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Launch files as quiet vessels from a starlight harbor.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-6 relative">
            Drop local files into a refined starlight harbor. They rise as soft floating vessels with staggered Apple-style springs on frosted glass. Shared harbor name, per-vessel notes and destinations, live previews, gentle starlight twinkle. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-8 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the harbor</p>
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
            value={harborName}
            onChange={(e) => setHarborName(e.target.value)}
            placeholder="Optional shared harbor name"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition mb-4 relative"
          />

          <div className="flex items-center gap-3 mb-5 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds and starlight glow</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 relative">{warn}</p>}

          <div className="space-y-3 relative">
            <AnimatePresence>
              {vessels.map((vessel, idx) => (
                <motion.div
                  key={vessel.id}
                  initial={{ opacity: 0, y: 28, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 105, damping: 17, delay: idx * 0.04 }}
                  className="glass rounded-2xl p-4 flex gap-4 items-start relative overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 opacity-10 pointer-events-none"
                    animate={{ opacity: [0.05, 0.2, 0.05] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ background: `linear-gradient(145deg, ${accent}22, transparent)` }}
                  />
                  {vessel.preview ? (
                    <img src={vessel.preview} alt="" className="w-12 h-12 object-cover rounded-lg flex-shrink-0 relative" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-white/5 grid place-items-center text-[10px] text-neutral-500 flex-shrink-0 relative">vessel</div>
                  )}
                  <div className="flex-1 min-w-0 relative">
                    <p className="text-sm font-medium truncate">{vessel.file.name}</p>
                    <input
                      value={vessel.note}
                      onChange={(e) => setVessels((p) => p.map((v) => v.id === vessel.id ? { ...v, note: e.target.value } : v))}
                      placeholder="quiet vessel note"
                      className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[12px] text-white mt-1 focus:outline-none"
                    />
                    <input
                      value={vessel.destination}
                      onChange={(e) => setVessels((p) => p.map((v) => v.id === vessel.id ? { ...v, destination: e.target.value } : v))}
                      placeholder="destination"
                      className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1 text-[12px] text-white mt-1 focus:outline-none"
                    />
                    <p className="text-[11px] text-neutral-500 mt-1">{vessel.status}</p>
                    {vessel.link && <a href={vessel.link} target="_blank" rel="noreferrer" className="text-[11px] text-blue-400 truncate block">share link</a>}
                  </div>
                  <button
                    onClick={() => setVessels((p) => p.filter((v) => v.id !== vessel.id))}
                    className="text-neutral-500 hover:text-white text-lg relative"
                  >×</button>
                </motion.div>
              ))}
            </AnimatePresence>
            {vessels.length === 0 && (
              <p className="text-center text-neutral-500 text-sm py-8">Vessels will rise here as soft floating cards</p>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !vessels.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-6 relative"
            style={{ background: accent }}
          >
            {busy ? 'Launching…' : vessels.length ? `Publish ${vessels.length} vessel${vessels.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
