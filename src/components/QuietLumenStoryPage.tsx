import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Chapter = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  caption: string;
};

export default function QuietLumenStoryPage() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [storyTitle, setStoryTitle] = useState('');
  const [storyNote, setStoryNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [masterLink, setMasterLink] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large story — may feel slower while publishing. No hard limits.' : null);
    const next: Chapter[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      caption: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setChapters((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!chapters.length || busy) return;
    setBusy(true);
    setMasterLink(null);
    const published: { name: string; link: string; caption: string }[] = [];

    for (const chapter of chapters) {
      if (chapter.status === 'done') continue;
      setChapters((p) => p.map((c) => c.id === chapter.id ? { ...c, status: 'uploading' } : c));
      try {
        const caption = [storyNote.trim(), chapter.caption.trim()].filter(Boolean).join(' · ') || chapter.file.name;
        const res = await publishLocalFile(chapter.file, {
          caption,
          color: accent,
          cardTitle: chapter.file.name,
          meta: { desk: 'quietlumenstory', storyTitle: storyTitle.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        if (link) published.push({ name: chapter.file.name, link, caption: chapter.caption.trim() });
        setChapters((p) => p.map((c) =>
          c.id === chapter.id
            ? { ...c, status: res.ok ? 'done' : 'error', link, error: res.error }
            : c
        ));
      } catch (e: any) {
        setChapters((p) => p.map((c) => c.id === chapter.id ? { ...c, status: 'error', error: e.message } : c));
      }
    }

    if (published.length) {
      const summary = [
        storyTitle.trim() || 'Quiet story',
        storyNote.trim(),
        '',
        ...published.map((p, i) => `${i + 1}. ${p.name}${p.caption ? ` — ${p.caption}` : ''}\n   ${p.link}`),
      ].filter(Boolean).join('\n');
      const blob = new Blob([summary], { type: 'text/plain' });
      const summaryFile = new File([blob], `${(storyTitle.trim() || 'story').replace(/[^a-z0-9._-]+/gi, '_') || 'story'}.txt`, { type: 'text/plain' });
      const res = await publishLocalFile(summaryFile, {
        caption: storyNote.trim() || 'A quiet multi-chapter story of local files.',
        color: accent,
        cardTitle: storyTitle.trim() || 'Quiet Lumen Story',
        meta: { desk: 'quietlumenstory', kind: 'story-summary', chapters: published.length },
      });
      if (res.ok && res.id) setMasterLink(shareUrls(res.id).app);
    }

    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -left-16 w-72 h-72 bg-[#BF5AF2]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Story</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Compose a quiet story.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as chapters. Give each a short caption. They settle into a living vertical story of frosted glass cards with staggered Apple-style springs. Shared title and note, per-chapter quiet captions, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link, including a master summary. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <input
            value={storyTitle}
            onChange={(e) => setStoryTitle(e.target.value)}
            placeholder="Optional story title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#BF5AF2]/40 transition"
          />

          <textarea
            value={storyNote}
            onChange={(e) => setStoryNote(e.target.value)}
            placeholder="Optional shared story note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-14 text-center mb-7 cursor-pointer hover:border-[#BF5AF2]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop chapters to begin</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose local files</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Story accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {chapters.map((chapter, idx) => (
              <motion.div
                key={chapter.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 170, damping: 22, delay: idx * 0.05 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 text-center text-xs font-medium text-neutral-500">{idx + 1}</div>
                  {chapter.preview ? (
                    <img src={chapter.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{chapter.file.name}</p>
                    <p className="text-xs text-neutral-500">{(chapter.file.size / 1024 / 1024).toFixed(1)} MB · {chapter.status}</p>
                    {chapter.link && (
                      <a href={chapter.link} target="_blank" rel="noreferrer" className="text-xs text-[#BF5AF2] truncate block mt-0.5">{chapter.link}</a>
                    )}
                    {chapter.error && <p className="text-xs text-red-400 mt-0.5">{chapter.error}</p>}
                  </div>
                  <button
                    onClick={() => setChapters((p) => p.filter((c) => c.id !== chapter.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    remove
                  </button>
                </div>
                <input
                  value={chapter.caption}
                  onChange={(e) => setChapters((p) => p.map((c) => c.id === chapter.id ? { ...c, caption: e.target.value } : c))}
                  placeholder="Optional chapter caption"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {masterLink && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-4 mb-4 border border-[#BF5AF2]/20"
            >
              <p className="text-xs text-neutral-400 mb-1">Master story link (polished Discord embed)</p>
              <a href={masterLink} target="_blank" rel="noreferrer" className="text-sm text-[#BF5AF2] break-all">{masterLink}</a>
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !chapters.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Composing…' : chapters.length ? `Publish ${chapters.length} chapter${chapters.length === 1 ? '' : 's'}` : 'Drop chapters first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
