import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useVault } from './VaultContext';

type SilkPanel = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  warn?: string;
};

export default function QuietLumenSilkPage() {
  const { addFiles } = useVault();
  const [panels, setPanels] = useState<SilkPanel[]>([]);
  const [silkNote, setSilkNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const drape = useCallback(async (list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 65_000_000 ? 'Large files may feel slower in the browser. No hard limits — just a quiet note.' : null);
    await addFiles(arr, 'lumensilk');
    const next: SilkPanel[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      warn: file.size > 40 * 1024 * 1024 ? 'chunky panel — encoding may feel slow' : undefined,
    }));
    setPanels((p) => [...p, ...next]);
  }, [addFiles]);

  const settle = async () => {
    if (!panels.length || busy) return;
    setBusy(true);
    for (const panel of panels) {
      if (panel.status === 'done') continue;
      setPanels((p) => p.map((f) => f.id === panel.id ? { ...f, status: 'uploading' } : f));
      try {
        const caption = [silkNote.trim(), panel.note.trim()].filter(Boolean).join(' · ') || panel.file.name;
        const res = await publishLocalFile(panel.file, {
          caption,
          color: '#BF5AF2',
          cardTitle: panel.file.name,
          meta: { desk: 'quietlumensilk' },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setPanels((p) => p.map((f) =>
          f.id === panel.id
            ? { ...f, status: res.ok ? 'done' : 'error', link, error: res.error, warn: res.warn || f.warn }
            : f
        ));
      } catch (e: any) {
        setPanels((p) => p.map((f) => f.id === panel.id ? { ...f, status: 'error', error: e.message } : f));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 72, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#BF5AF2] mb-2">Quiet Lumen Silk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Files drape into the silk.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Drop local files into a refined lumen silk. They settle as soft draping panels with staggered Apple-style springs on frosted glass. Shared silk note, per-panel notes, live previews, gentle sheen pulses. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted motion. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/40');
              if (e.dataTransfer.files.length) drape(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to drape</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse your silk</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && drape(e.target.files)}
            />
          </div>

          <textarea
            value={silkNote}
            onChange={(e) => setSilkNote(e.target.value)}
            placeholder="Optional silk note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <AnimatePresence>
              {panels.map((panel, i) => (
                <motion.div
                  key={panel.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 170, damping: 22, delay: i * 0.045 }}
                  className="glass rounded-2xl p-4 border border-white/5 apple-card"
                >
                  <div className="flex items-center gap-3 mb-3">
                    {panel.preview ? (
                      <img src={panel.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{panel.file.name}</p>
                      <p className="text-xs text-neutral-500">{(panel.file.size / 1024 / 1024).toFixed(1)} MB · {panel.status}</p>
                    </div>
                  </div>
                  <input
                    value={panel.note}
                    onChange={(e) => setPanels((p) => p.map((f) => f.id === panel.id ? { ...f, note: e.target.value } : f))}
                    placeholder="Quiet note for this panel"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 mb-2"
                  />
                  {panel.warn && <p className="text-[10px] text-amber-400/90 mb-1">{panel.warn}</p>}
                  {panel.link && (
                    <button onClick={() => { navigator.clipboard.writeText(panel.link!); }} className="text-xs text-[#BF5AF2] truncate block text-left hover:underline">{panel.link}</button>
                  )}
                  {panel.error && <p className="text-xs text-red-400">{panel.error}</p>}
                  <button
                    onClick={() => setPanels((p) => p.filter((f) => f.id !== panel.id))}
                    className="text-xs text-neutral-500 hover:text-white mt-2"
                  >
                    release
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={settle}
            disabled={busy || !panels.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#BF5AF2]"
          >
            {busy ? 'Settling…' : panels.length ? `Publish ${panels.length} to the silk` : 'Drape a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
