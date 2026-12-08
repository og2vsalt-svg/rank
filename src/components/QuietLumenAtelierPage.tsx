import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type Panel = {
  file: File;
  preview?: string;
  id: string;
  note: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function QuietLumenAtelierPage() {
  const [panels, setPanels] = useState<Panel[]>([]);
  const [title, setTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — uploads may feel slower. No hard limits.' : null);
    const next: Panel[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      note: '',
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setPanels((p) => [...p, ...next]);
  }, []);

  const move = (id: string, dir: -1 | 1) => {
    setPanels((p) => {
      const i = p.findIndex((x) => x.id === id);
      if (i < 0) return p;
      const j = i + dir;
      if (j < 0 || j >= p.length) return p;
      const copy = [...p];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  };

  const publish = async () => {
    if (!panels.length || busy) return;
    setBusy(true);
    for (const panel of panels) {
      if (panel.status === 'done') continue;
      setPanels((p) => p.map((i) => i.id === panel.id ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(panel.file, {
          caption: panel.note.trim() || sharedNote.trim() || panel.file.name,
          color: accent,
          cardTitle: title.trim() || panel.file.name,
          meta: { desk: 'quietlumenatelier', sharedTitle: title.trim() || null, sharedNote: sharedNote.trim() || null, panelNote: panel.note.trim() || null },
        });
        setPanels((p) => p.map((i) =>
          i.id === panel.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
            : i
        ));
      } catch (e: any) {
        setPanels((p) => p.map((i) => i.id === panel.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Atelier</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Arrange files in a quiet atelier.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files. Reorder them as floating glass panels with individual notes. Shared title, quiet note, and accent weave them together. Soft size warnings only — never hard limits. Every share link carries a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.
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
            className="border-2 border-dashed border-white/12 rounded-3xl p-14 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files here</p>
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
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional shared title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition"
          />

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared quiet note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {panels.map((panel, idx) => (
              <motion.div
                key={panel.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3"
              >
                <div className="flex items-center gap-4">
                  {panel.preview ? (
                    <img src={panel.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{panel.file.name}</p>
                    <p className="text-xs text-neutral-500">{(panel.file.size / 1024 / 1024).toFixed(1)} MB · {panel.status}</p>
                    {panel.link && (
                      <a href={panel.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 truncate block mt-0.5">{panel.link}</a>
                    )}
                    {panel.error && <p className="text-xs text-red-400 mt-0.5">{panel.error}</p>}
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => move(panel.id, -1)} disabled={idx === 0} className="text-xs text-neutral-500 hover:text-white disabled:opacity-30">↑</button>
                    <button onClick={() => move(panel.id, 1)} disabled={idx === panels.length - 1} className="text-xs text-neutral-500 hover:text-white disabled:opacity-30">↓</button>
                  </div>
                  <button
                    onClick={() => setPanels((p) => p.filter((i) => i.id !== panel.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    remove
                  </button>
                </div>
                <textarea
                  value={panel.note}
                  onChange={(e) => setPanels((p) => p.map((i) => i.id === panel.id ? { ...i, note: e.target.value } : i))}
                  placeholder="Optional quiet note for this panel"
                  rows={1}
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 transition resize-none"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !panels.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : panels.length ? `Publish ${panels.length} panel${panels.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
