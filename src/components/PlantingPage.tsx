import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Plant = {
  file: File;
  preview?: string;
  id: string;
  status: 'seed' | 'growing' | 'ripe' | 'wilted';
  link?: string;
  error?: string;
  note: string;
};

export default function PlantingPage() {
  const { navigate } = useRouter();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [groveTitle, setGroveTitle] = useState('');
  const [groveNote, setGroveNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const plantFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'A full planting. Encoding may feel slow. No hard limits — only a soft note.' : null);
    const next: Plant[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'seed',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setPlants((p) => [...p, ...next]);
  }, []);

  const harvest = async () => {
    if (!plants.length || busy) return;
    setBusy(true);
    for (const plant of plants) {
      if (plant.status === 'ripe') continue;
      setPlants((p) => p.map((i) => i.id === plant.id ? { ...i, status: 'growing' } : i));
      try {
        const fullNote = [groveTitle.trim(), groveNote.trim(), plant.note.trim()].filter(Boolean).join(' · ') || plant.file.name;
        const res = await publishLocalFile(plant.file, {
          caption: fullNote,
          color: accent,
          cardTitle: groveTitle.trim() || plant.file.name,
          meta: { desk: 'planting', accent },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setPlants((p) => p.map((i) =>
          i.id === plant.id
            ? { ...i, status: res.ok ? 'ripe' : 'wilted', link, error: res.error }
            : i
        ));
      } catch (e: any) {
        setPlants((p) => p.map((i) => i.id === plant.id ? { ...i, status: 'wilted', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  const previewTitle = groveTitle.trim() || 'Planting';
  const previewDesc = groveNote.trim() || 'Quiet plantings. Local files rise into shared links with polished Discord embeds. Soft size notes only.';

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Planting</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Plant quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living planting. Shared title and note. Individual captions. Staggered Apple-style springs. Live Discord preview. Soft warnings only — never hard limits.
          </p>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <input
              value={groveTitle}
              onChange={(e) => setGroveTitle(e.target.value)}
              placeholder="Planting title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-3 bg-black/30 border border-white/10 rounded-2xl px-4 py-3">
              <span className="text-sm text-neutral-400">Accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded cursor-pointer bg-transparent border-0" />
              <span className="text-xs text-neutral-500">{accent}</span>
            </div>
          </div>

          <textarea
            value={groveNote}
            onChange={(e) => setGroveNote(e.target.value)}
            placeholder="Planting note (appears in Discord embeds)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40');
              if (e.dataTransfer.files.length) plantFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to plant</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse your planting</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && plantFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="space-y-3 mb-8">
            <AnimatePresence>
              {plants.map((plant, i) => (
                <motion.div
                  key={plant.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20, delay: i * 0.04 }}
                  className="glass rounded-2xl p-4 flex items-center gap-4 border border-white/5"
                >
                  {plant.preview ? (
                    <img src={plant.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">seed</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{plant.file.name}</p>
                    <p className="text-xs text-neutral-500">{(plant.file.size / 1024 / 1024).toFixed(1)} MB · {plant.status}</p>
                    <input
                      value={plant.note}
                      onChange={(e) => setPlants((p) => p.map((x) => x.id === plant.id ? { ...x, note: e.target.value } : x))}
                      placeholder="individual note"
                      className="mt-1.5 w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none border-b border-white/5 pb-0.5"
                    />
                    {plant.link && (
                      <button onClick={() => navigate('share', plant.link!.split('/').pop() || '')} className="text-xs text-[#0A84FF] truncate block mt-1 text-left">{plant.link}</button>
                    )}
                    {plant.error && <p className="text-xs text-red-400 mt-0.5">{plant.error}</p>}
                  </div>
                  <button
                    onClick={() => setPlants((p) => p.filter((x) => x.id !== plant.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    uproot
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 rounded-2xl overflow-hidden border border-white/10 bg-black/40"
          >
            <div className="px-4 py-2 text-[11px] text-neutral-500 border-b border-white/5">Live Discord embed preview</div>
            <div className="p-4 flex gap-4">
              <div className="w-1 rounded-full" style={{ background: accent }} />
              <div>
                <p className="text-sm font-medium text-white">{previewTitle}</p>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{previewDesc}</p>
                <p className="text-[11px] text-neutral-500 mt-2">rankvault planting · soft warnings only</p>
              </div>
            </div>
          </motion.div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={harvest}
            disabled={busy || !plants.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Growing…' : plants.length ? `Plant ${plants.length} file${plants.length === 1 ? '' : 's'}` : 'Drop a seed first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
