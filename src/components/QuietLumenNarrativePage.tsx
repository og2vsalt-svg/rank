import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Slide = {
  id: string;
  file: File;
  preview?: string;
  caption: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function QuietLumenNarrativePage() {
  const { navigate } = useRouter();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [storyTitle, setStoryTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while mapping. No hard limits.' : null);
    const next: Slide[] = arr.map((file) => ({
      id: Math.random().toString(36).slice(2, 10),
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      caption: '',
      status: 'queued',
    }));
    setSlides((p) => [...p, ...next]);
  }, []);

  const move = (index: number, dir: -1 | 1) => {
    setSlides((p) => {
      const next = [...p];
      const target = index + dir;
      if (target < 0 || target >= next.length) return p;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const publish = async () => {
    if (!slides.length || busy) return;
    setBusy(true);
    for (const slide of slides) {
      if (slide.status === 'done') continue;
      setSlides((p) => p.map((s) => s.id === slide.id ? { ...s, status: 'uploading' } : s));
      try {
        const caption = [storyTitle.trim(), slide.caption.trim()].filter(Boolean).join(' · ') || slide.file.name;
        const res = await publishLocalFile(slide.file, {
          caption,
          color: accent,
          cardTitle: slide.file.name,
          meta: { desk: 'quietlumennarrative', storyTitle: storyTitle.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setSlides((p) => p.map((s) =>
          s.id === slide.id
            ? { ...s, status: res.ok ? 'done' : 'error', link, error: res.error }
            : s
        ));
      } catch (e: any) {
        setSlides((p) => p.map((s) => s.id === slide.id ? { ...s, status: 'error', error: e.message } : s));
      }
    }
    setBusy(false);
  };

  const current = slides[previewIndex];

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
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#5AC8FA]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Narrative</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Sequence a quiet story.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into ordered slides. Interleave each with a quiet caption. Preview the living sequence with soft Apple-style springs, then publish. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted frosted glass throughout. Different from the pure file vault.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to sequence</p>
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
            value={storyTitle}
            onChange={(e) => setStoryTitle(e.target.value)}
            placeholder="Optional story title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Narrative accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          {slides.length > 0 && (
            <div className="mb-6">
              <p className="text-[13px] text-neutral-500 mb-3">Preview</p>
              <div className="relative glass rounded-3xl overflow-hidden aspect-[4/3] border border-white/5">
                <AnimatePresence mode="wait">
                  {current && (
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                      className="absolute inset-0 flex flex-col items-center justify-center p-6"
                    >
                      {current.preview ? (
                        <img src={current.preview} alt="" className="max-h-[70%] max-w-full rounded-2xl object-contain" />
                      ) : (
                        <div className="w-24 h-24 rounded-2xl bg-white/5 grid place-items-center text-sm text-neutral-500">file</div>
                      )}
                      {current.caption && (
                        <p className="mt-4 text-center text-sm text-neutral-300 max-w-sm">{current.caption}</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                  <button
                    onClick={() => setPreviewIndex((i) => Math.max(0, i - 1))}
                    disabled={previewIndex === 0}
                    className="px-3 py-1 text-xs rounded-full bg-black/40 text-white disabled:opacity-30"
                  >prev</button>
                  <span className="text-xs text-neutral-400 self-center">{previewIndex + 1} / {slides.length}</span>
                  <button
                    onClick={() => setPreviewIndex((i) => Math.min(slides.length - 1, i + 1))}
                    disabled={previewIndex === slides.length - 1}
                    className="px-3 py-1 text-xs rounded-full bg-black/40 text-white disabled:opacity-30"
                  >next</button>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence>
            {slides.map((slide, index) => (
              <motion.div
                key={slide.id}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 210, damping: 23 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5"
              >
                <div className="flex items-center gap-4">
                  {slide.preview ? (
                    <img src={slide.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{slide.file.name}</p>
                    <p className="text-xs text-neutral-500">{(slide.file.size / 1024 / 1024).toFixed(1)} MB · {slide.status}</p>
                    {slide.link && (
                      <button onClick={() => navigate('share', slide.link!.split('/').pop() || '')} className="text-xs text-sky-400 truncate block mt-0.5 text-left">{slide.link}</button>
                    )}
                    {slide.error && <p className="text-xs text-red-400 mt-0.5">{slide.error}</p>}
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => move(index, -1)} className="text-xs text-neutral-500 hover:text-white px-2">up</button>
                    <button onClick={() => move(index, 1)} className="text-xs text-neutral-500 hover:text-white px-2">down</button>
                  </div>
                  <button
                    onClick={() => setSlides((p) => p.filter((s) => s.id !== slide.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    remove
                  </button>
                </div>
                <input
                  value={slide.caption}
                  onChange={(e) => setSlides((p) => p.map((s) => s.id === slide.id ? { ...s, caption: e.target.value } : s))}
                  placeholder="Caption for this slide"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !slides.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : slides.length ? `Publish ${slides.length} slide${slides.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
