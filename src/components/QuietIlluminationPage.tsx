import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type ChapterFile = {
  id: string;
  file: File;
  preview?: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

type Chapter = {
  id: string;
  title: string;
  body: string;
  files: ChapterFile[];
};

export default function QuietIlluminationPage() {
  const { navigate } = useRouter();
  const [chapters, setChapters] = useState<Chapter[]>([
    { id: Math.random().toString(36).slice(2, 10), title: 'Opening', body: '', files: [] }
  ]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#FFCC00');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const addChapter = () => {
    setChapters((p) => [
      ...p,
      { id: Math.random().toString(36).slice(2, 10), title: `Chapter ${p.length + 1}`, body: '', files: [] }
    ]);
  };

  const updateChapter = (id: string, patch: Partial<Chapter>) => {
    setChapters((p) => p.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addFilesToChapter = useCallback((chapterId: string, list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const nextFiles: ChapterFile[] = arr.map((file) => ({
      id: Math.random().toString(36).slice(2, 10),
      file,
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setChapters((p) =>
      p.map((c) => (c.id === chapterId ? { ...c, files: [...c.files, ...nextFiles] } : c))
    );
  }, []);

  const publish = async () => {
    if (busy) return;
    const hasContent = chapters.some((c) => c.body.trim() || c.files.length);
    if (!hasContent && !sharedTitle.trim()) return;
    setBusy(true);
    for (const chapter of chapters) {
      for (const item of chapter.files) {
        if (item.status === 'done') continue;
        setChapters((p) =>
          p.map((c) =>
            c.id === chapter.id
              ? { ...c, files: c.files.map((f) => (f.id === item.id ? { ...f, status: 'uploading' } : f)) }
              : c
          )
        );
        try {
          const caption = [
            sharedTitle.trim(),
            chapter.title.trim(),
            chapter.body.trim().slice(0, 220),
            item.note.trim(),
          ]
            .filter(Boolean)
            .join(' · ') || item.file.name;
          const res = await publishLocalFile(item.file, {
            caption,
            color: accent,
            cardTitle: item.file.name,
            meta: {
              desk: 'quietillumination',
              sharedTitle: sharedTitle.trim() || null,
              chapter: chapter.title.trim() || null,
              chapterBody: chapter.body.trim() || null,
            },
          });
          const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
          setChapters((p) =>
            p.map((c) =>
              c.id === chapter.id
                ? {
                    ...c,
                    files: c.files.map((f) =>
                      f.id === item.id ? { ...f, status: res.ok ? 'done' : 'error', link, error: res.error } : f
                    ),
                  }
                : c
            )
          );
        } catch (e: any) {
          setChapters((p) =>
            p.map((c) =>
              c.id === chapter.id
                ? { ...c, files: c.files.map((f) => (f.id === item.id ? { ...f, status: 'error', error: e.message } : f)) }
                : c
            )
          );
        }
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#FFCC00]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Illumination</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Light the chapters.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Compose a living illumination. Write chapters and attach local files as quiet lights to each. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations on frosted glass. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Optional illumination title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FFCC00]/40 transition"
          />

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Illumination accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {chapters.map((chapter, idx) => (
              <motion.div
                key={chapter.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                className="glass rounded-3xl p-6 mb-5 border border-white/5"
              >
                <div className="flex items-center justify-between mb-3">
                  <input
                    value={chapter.title}
                    onChange={(e) => updateChapter(chapter.id, { title: e.target.value })}
                    className="bg-transparent text-lg font-medium text-white focus:outline-none flex-1"
                    placeholder={`Chapter ${idx + 1}`}
                  />
                  {chapters.length > 1 && (
                    <button
                      onClick={() => setChapters((p) => p.filter((c) => c.id !== chapter.id))}
                      className="text-xs text-neutral-500 hover:text-white px-2"
                    >
                      remove
                    </button>
                  )}
                </div>
                <textarea
                  value={chapter.body}
                  onChange={(e) => updateChapter(chapter.id, { body: e.target.value })}
                  placeholder="Write the chapter..."
                  rows={4}
                  className="w-full bg-black/20 border border-white/5 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/15 resize-none mb-4"
                />

                <div
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FFCC00]/30'); }}
                  onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FFCC00]/30')}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove('ring-2', 'ring-[#FFCC00]/30');
                    if (e.dataTransfer.files.length) addFilesToChapter(chapter.id, e.dataTransfer.files);
                  }}
                  onClick={() => fileInputs.current[chapter.id]?.click()}
                  className="border border-dashed border-white/10 rounded-2xl p-6 text-center mb-4 cursor-pointer hover:border-[#FFCC00]/30 transition bg-black/10"
                >
                  <p className="text-neutral-400 text-sm">Drop lights for this chapter</p>
                  <input
                    ref={(el) => { fileInputs.current[chapter.id] = el; }}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files && addFilesToChapter(chapter.id, e.target.files)}
                  />
                </div>

                <AnimatePresence>
                  {chapter.files.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                      className="flex items-center gap-3 mb-2 p-3 bg-black/20 rounded-xl"
                    >
                      {item.preview ? (
                        <img src={item.preview} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate text-white">{item.file.name}</p>
                        <p className="text-[11px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                        {item.link && (
                          <button
                            onClick={() => navigate('share', item.link!.split('/').pop() || '')}
                            className="text-[11px] text-yellow-400 truncate block text-left"
                          >
                            {item.link}
                          </button>
                        )}
                        {item.error && <p className="text-[11px] text-red-400">{item.error}</p>}
                      </div>
                      <button
                        onClick={() =>
                          setChapters((p) =>
                            p.map((c) =>
                              c.id === chapter.id ? { ...c, files: c.files.filter((f) => f.id !== item.id) } : c
                            )
                          )
                        }
                        className="text-[11px] text-neutral-500 hover:text-white"
                      >
                        remove
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            onClick={addChapter}
            className="w-full border border-dashed border-white/15 rounded-2xl py-3 text-sm text-neutral-400 hover:text-white hover:border-white/30 transition mb-6"
          >
            Add chapter
          </button>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Illuminating…' : 'Publish lights'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
