import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Beat = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietStorylinePage() {
  const { navigate } = useRouter();
  const [beats, setBeats] = useState<Beat[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next: Beat[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setBeats((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!beats.length || busy) return;
    setBusy(true);
    for (const beat of beats) {
      if (beat.status === 'done') continue;
      setBeats((p) => p.map((b) => b.id === beat.id ? { ...b, status: 'uploading' } : b));
      try {
        const caption = [sharedNote.trim(), beat.note.trim()].filter(Boolean).join(' · ') || beat.file.name;
        const res = await publishLocalFile(beat.file, {
          caption,
          color: accent,
          cardTitle: beat.file.name,
          meta: { desk: 'quietstoryline', sharedNote: sharedNote.trim() || null, order: beats.findIndex((b) => b.id === beat.id) },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setBeats((p) => p.map((b) =>
          b.id === beat.id
            ? { ...b, status: res.ok ? 'done' : 'error', link, error: res.error }
            : b
        ));
      } catch (e: any) {
        setBeats((p) => p.map((b) => b.id === beat.id ? { ...b, status: 'error', error: e.message } : b));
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
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-[#FF9F0A]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Storyline</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Tell it in order.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as story beats. Reorder them freely with soft springs. Shared note threads through the sequence. Per-beat notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style animations on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF9F0A]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-[#FF9F0A]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to add beats</p>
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
            placeholder="Optional shared story note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FF9F0A]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Story accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <Reorder.Group axis="y" values={beats} onReorder={setBeats} className="space-y-3 mb-4">
            <AnimatePresence>
              {beats.map((beat) => (
                <Reorder.Item key={beat.id} value={beat} className="glass rounded-2xl p-4 flex flex-col gap-3 border border-white/5 cursor-grab active:cursor-grabbing">
                  <div className="flex items-center gap-4">
                    {beat.preview ? (
                      <img src={beat.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{beat.file.name}</p>
                      <p className="text-xs text-neutral-500">{(beat.file.size / 1024 / 1024).toFixed(1)} MB · {beat.status}</p>
                      {beat.link && (
                        <button onClick={() => navigate('share', beat.link!.split('/').pop() || '')} className="text-xs text-orange-400 truncate block mt-0.5 text-left">{beat.link}</button>
                      )}
                      {beat.error && <p className="text-xs text-red-400 mt-0.5">{beat.error}</p>}
                    </div>
                    <button
                      onClick={() => setBeats((p) => p.filter((b) => b.id !== beat.id))}
                      className="text-xs text-neutral-500 hover:text-white px-2"
                    >
                      remove
                    </button>
                  </div>
                  <input
                    value={beat.note}
                    onChange={(e) => setBeats((p) => p.map((b) => b.id === beat.id ? { ...b, note: e.target.value } : b))}
                    placeholder="Optional beat note"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !beats.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Sequencing…' : beats.length ? `Sequence ${beats.length} beat${beats.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
