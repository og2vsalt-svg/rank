import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type TimelineItem = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  note: string;
  timestamp: number;
  error?: string;
};

export default function QuietTimelinePage() {
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — uploads may feel slower. No hard limits.' : null);
    const now = Date.now();
    const next: TimelineItem[] = arr.map((file, i) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      note: '',
      timestamp: now + i * 1000,
    }));
    setItems((p) => [...p, ...next].sort((a, b) => b.timestamp - a.timestamp));
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(item.file, {
          caption: item.note.trim() || sharedNote.trim() || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'quiettimeline', sharedNote: sharedNote.trim() || null, itemNote: item.note.trim() || null, stamp: item.timestamp },
        });
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link: res.embed, error: res.error }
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
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 apple-card"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Timeline</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">File drops as a quiet story.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Add local files to a vertical timeline. Stamp each with a note. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations. Different from a pure file vault.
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
            <p className="text-neutral-300 text-[15px]">Drop files into the timeline</p>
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
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent for embeds</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative border-l border-white/10 ml-4 pl-6 space-y-4">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.03 }}
                  className="relative glass rounded-2xl p-4"
                >
                  <div className="absolute -left-[29px] top-5 w-3 h-3 rounded-full border-2 border-white/30 bg-[#0A84FF]" style={{ background: accent }} />
                  <div className="flex gap-3">
                    {item.preview ? (
                      <img src={item.preview} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 shrink-0">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{new Date(item.timestamp).toLocaleTimeString()} · {(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                      <input
                        value={item.note}
                        onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                        placeholder="Quiet note for this moment"
                        className="w-full bg-black/30 border border-white/5 rounded-lg px-2 py-1.5 text-xs text-white mt-2 focus:outline-none"
                      />
                      {item.link && (
                        <a href={item.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 truncate block mt-1">{item.link}</a>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-1">{item.error}</p>}
                    </div>
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="text-xs text-neutral-500 hover:text-white self-start"
                    >
                      remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {items.length === 0 && <p className="text-sm text-neutral-500 py-8">The timeline is quiet. Drop a file to begin.</p>}
          </div>

          <motion.button
            whileTap={{ scale: 0.975 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-8"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : items.length ? `Publish timeline (${items.length})` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
