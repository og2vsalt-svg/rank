import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import Navbar from './Navbar';
import { useRouter } from './Router';

type Step = {
  id: string;
  file: File;
  note: string;
  thumb?: string;
  published?: string;
  warn?: string;
};

export default function QuietSequenceHorizonPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [steps, setSteps] = useState<Step[]>([]);
  const [publishing, setPublishing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | null) => {
    if (!list) return;
    const next: Step[] = Array.from(list).map((f) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const thumb = f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined;
      return { id, file: f, note: '', thumb };
    });
    setSteps((prev) => [...prev, ...next]);
  }, []);

  const updateNote = (id: string, note: string) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, note } : s)));
  };

  const remove = (id: string) => {
    setSteps((prev) => {
      const s = prev.find((x) => x.id === id);
      if (s?.thumb) URL.revokeObjectURL(s.thumb);
      return prev.filter((x) => x.id !== id);
    });
  };

  const publishSequence = async () => {
    if (!steps.length) return;
    setPublishing(true);
    const updated = [...steps];
    for (let i = 0; i < updated.length; i++) {
      const s = updated[i];
      if (s.published) continue;
      try {
        const pub = await publishLocalFile(s.file, {
          caption: s.note.trim() || sharedNote.trim() || `step ${i + 1}`,
          cardTitle: title.trim() || s.file.name,
          color: accent,
          meta: { desk: 'quietsequencehorizon', sequence: i + 1, note: s.note },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          updated[i] = { ...s, published: urls.embed, warn: pub.warn || undefined };
        }
      } catch {
        // continue softly
      }
    }
    setSteps(updated);
    setPublishing(false);
  };

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">quiet sequence horizon</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">a living sequence.<br />steps that settle.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Drop local files into a numbered horizon. Each step carries its own quiet note and settles with staggered Apple-style springs. Shared title and accent. Publish each as a polished Discord embed link. Soft size warnings only. No hard limits. All prior desks remain fully intact.
          </p>
        </motion.div>

        <div className="glass rounded-[32px] p-8 md:p-12 mb-10">
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="sequence title"
              className="w-full px-5 py-3.5 rounded-2xl bg-black/20 border border-white/10 text-base outline-none focus:border-[#0A84FF]/40 transition"
            />
            <input
              value={sharedNote}
              onChange={(e) => setSharedNote(e.target.value)}
              placeholder="shared note (optional)"
              className="w-full px-5 py-3.5 rounded-2xl bg-black/20 border border-white/10 text-base outline-none focus:border-[#0A84FF]/40 transition"
            />
          </div>
          <div className="flex items-center gap-4 mb-8">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/10 bg-transparent" />
            <span className="text-sm text-neutral-400">Accent for embeds and springs</span>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-8 cursor-pointer hover:border-white/25 transition bg-black/10"
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            <p className="text-neutral-300 mb-2">Drop files here or click to choose</p>
            <p className="text-xs text-neutral-500">soft size warnings only · never hard limits</p>
          </div>

          <AnimatePresence>
            {steps.length > 0 && (
              <motion.div className="space-y-4 mb-8">
                {steps.map((s, idx) => (
                  <motion.div
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 22, delay: idx * 0.03 }}
                    className="glass rounded-2xl p-5 flex items-start gap-4"
                    style={{ borderLeft: `4px solid ${accent}` }}
                  >
                    <div className="w-8 h-8 rounded-full bg-white/10 grid place-items-center text-sm font-medium shrink-0">{idx + 1}</div>
                    {s.thumb ? (
                      <img src={s.thumb} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-white/5 grid place-items-center text-xs text-neutral-500 shrink-0">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate mb-1">{s.file.name}</p>
                      <p className="text-xs text-neutral-500 mb-2">
                        {prettySize(s.file.size)}
                        {s.file.size > 40 * 1024 * 1024 ? ' · large — browser may feel slow' : ''}
                      </p>
                      <input
                        value={s.note}
                        onChange={(e) => updateNote(s.id, e.target.value)}
                        placeholder="quiet note for this step"
                        className="w-full px-3 py-2 rounded-xl bg-black/20 border border-white/10 text-sm outline-none mb-2"
                      />
                      {s.published && (
                        <a href={s.published} target="_blank" rel="noreferrer" className="text-xs text-blue-400 truncate block">{s.published}</a>
                      )}
                      {s.warn && <p className="text-xs text-amber-300 mt-1">{s.warn}</p>}
                    </div>
                    {!s.published && (
                      <button onClick={() => remove(s.id)} className="text-xs text-neutral-500 hover:text-white shrink-0">remove</button>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={publishSequence}
            disabled={publishing || !steps.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-lg"
            style={{ background: accent }}
          >
            {publishing ? 'Publishing sequence…' : `Publish ${steps.length} step${steps.length === 1 ? '' : 's'}`}
          </motion.button>
        </div>

        <p className="text-center text-xs text-neutral-500">Every resulting link ships with a polished Discord embed. Prior features stay fully intact.</p>
        <button onClick={() => navigate('home')} className="block mx-auto mt-8 text-sm text-neutral-500 hover:text-white">← back home</button>
      </div>
    </div>
  );
}
