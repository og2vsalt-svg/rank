import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Entry = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  when: string;
};

export default function QuietChroniclePage() {
  const { navigate } = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [chapter, setChapter] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large files may take a moment. No hard limits.' : null);
    const next: Entry[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      when: new Date().toISOString().slice(0, 16),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setEntries((p) => [...p, ...next].sort((a, b) => a.when.localeCompare(b.when)));
  }, []);

  const publish = async () => {
    if (!entries.length || busy) return;
    setBusy(true);
    for (const entry of entries) {
      if (entry.status === 'done') continue;
      setEntries((p) => p.map((e) => e.id === entry.id ? { ...e, status: 'uploading' } : e));
      try {
        const caption = [chapter.trim(), entry.note.trim(), entry.when].filter(Boolean).join(' · ') || entry.file.name;
        const res = await publishLocalFile(entry.file, {
          caption,
          color: '#AF52DE',
          cardTitle: entry.file.name,
          meta: { desk: 'quietchronicle', when: entry.when },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setEntries((p) => p.map((e) =>
          e.id === entry.id
            ? { ...e, status: res.ok ? 'done' : 'error', link, error: res.error }
            : e
        ));
      } catch (err: any) {
        setEntries((p) => p.map((e) => e.id === entry.id ? { ...e, status: 'error', error: err.message } : e));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-2">Quiet Chronicle</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">A living timeline.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files onto a quiet chronicle. Each settles into its moment with soft Apple-style springs. Publish with polished Discord embeds. Soft size warnings only.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#AF52DE]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40');
              if (e.dataTransfer.files.length) add(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-14 text-center mb-6 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to chronicle</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && add(e.target.files)} />
          </div>

          <textarea
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="Optional chapter title"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {entries.map((entry) => (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5 relative pl-6"
              >
                <div className="absolute left-2 top-4 bottom-4 w-px bg-white/10" />
                <div className="flex items-center gap-4">
                  {entry.preview ? <img src={entry.preview} alt="" className="w-12 h-12 rounded-xl object-cover" /> : <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{entry.file.name}</p>
                    <p className="text-xs text-neutral-500">{(entry.file.size / 1024 / 1024).toFixed(1)} MB · {entry.status}</p>
                    {entry.link && <button onClick={() => navigate('share', entry.link!.split('/').pop() || '')} className="text-xs text-[#AF52DE] truncate block mt-0.5 text-left">{entry.link}</button>}
                    {entry.error && <p className="text-xs text-red-400 mt-0.5">{entry.error}</p>}
                  </div>
                  <button onClick={() => setEntries((p) => p.filter((e) => e.id !== entry.id))} className="text-xs text-neutral-500 hover:text-white px-2">remove</button>
                </div>
                <input
                  type="datetime-local"
                  value={entry.when}
                  onChange={(e) => setEntries((p) => p.map((en) => en.id === entry.id ? { ...en, when: e.target.value } : en).sort((a, b) => a.when.localeCompare(b.when)))}
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                />
                <input
                  value={entry.note}
                  onChange={(e) => setEntries((p) => p.map((en) => en.id === entry.id ? { ...en, note: e.target.value } : en))}
                  placeholder="Note for this moment"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !entries.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2 bg-[#AF52DE]"
          >
            {busy ? 'Recording…' : entries.length ? `Publish ${entries.length} to the chronicle` : 'Add a moment first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
