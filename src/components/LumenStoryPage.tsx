import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Chapter = {
  id: string;
  title: string;
  body: string;
  status: 'idle' | 'uploading' | 'done' | 'error';
  embed?: string;
  error?: string;
};

export default function LumenStoryPage() {
  const [chapters, setChapters] = useState<Chapter[]>([
    { id: '1', title: '', body: '', status: 'idle' },
  ]);
  const [storyTitle, setStoryTitle] = useState('');
  const [sharedAccent, setSharedAccent] = useState('#0A84FF');
  const [globalWarn, setGlobalWarn] = useState('');

  const ACCENTS = ['#0A84FF', '#AF52DE', '#FF9F0A', '#30D158', '#FF375F', '#64D2FF', '#FFD60A'];

  const addChapter = () => {
    setChapters((prev) => [
      ...prev,
      { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: '', body: '', status: 'idle' },
    ]);
  };

  const update = (id: string, patch: Partial<Chapter>) => {
    setChapters((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const remove = (id: string) => {
    setChapters((prev) => prev.filter((c) => c.id !== id));
  };

  const checkSize = useCallback((body: string) => {
    const kb = new Blob([body]).size / 1024;
    if (kb > 100) setGlobalWarn('Long chapter — may feel slow while sealing. No hard limits.');
    else setGlobalWarn('');
  }, []);

  const publishChapter = async (ch: Chapter) => {
    if (!ch.body.trim()) return;
    update(ch.id, { status: 'uploading', error: undefined });
    try {
      const name = (ch.title.trim() || 'chapter') + '.txt';
      const file = new File([ch.body], name, { type: 'text/plain' });
      const res = await publishLocalFile(file, {
        caption: ch.title.trim() || storyTitle || 'A chapter from Lumen Story',
        color: sharedAccent,
        cardTitle: ch.title.trim() || name,
        meta: { desk: 'lumenstory', story: storyTitle || null },
      });
      if (res.ok && res.embed) {
        update(ch.id, { status: 'done', embed: res.embed });
        try { await navigator.clipboard.writeText(res.embed); } catch {}
      } else {
        update(ch.id, { status: 'error', error: res.error || 'could not seal' });
      }
    } catch (e: any) {
      update(ch.id, { status: 'error', error: e?.message || 'failed' });
    }
  };

  const publishAll = async () => {
    for (const ch of chapters) {
      if (ch.status === 'idle' || ch.status === 'error') await publishChapter(ch);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#0A84FF] uppercase mb-2">lumen story</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-none">
            Chapters. Notes. Shares.
          </h1>
          <p className="text-neutral-400 mt-3 max-w-lg mx-auto leading-relaxed">
            Write a living story in quiet chapters. Each seals as its own polished share with Discord embeds. Soft size warnings only. Different from the pure file vault. All prior desks remain fully intact. Apple-style springs on frosted glass.
          </p>
        </motion.div>

        <div className="glass rounded-3xl p-6 mb-8">
          <input
            value={storyTitle}
            onChange={(e) => setStoryTitle(e.target.value)}
            placeholder="Story title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 mb-4"
          />
          <div className="flex gap-2 items-center">
            <span className="text-xs text-neutral-500">shared accent</span>
            {ACCENTS.map((c) => (
              <button
                key={c}
                onClick={() => setSharedAccent(c)}
                className={`w-6 h-6 rounded-full border-2 ${
                  sharedAccent === c ? 'border-white' : 'border-transparent'
                }`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {globalWarn && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-amber-300/80 text-center mb-6">
            {globalWarn}
          </motion.p>
        )}

        <div className="grid gap-5">
          <AnimatePresence>
            {chapters.map((ch, i) => (
              <motion.div
                key={ch.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 180, damping: 24 }}
                className="glass rounded-3xl p-5 border border-white/5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-neutral-500">chapter {i + 1}</span>
                  {chapters.length > 1 && (
                    <button onClick={() => remove(ch.id)} className="text-xs text-neutral-500 hover:text-red-400">
                      remove
                    </button>
                  )}
                </div>
                <input
                  value={ch.title}
                  onChange={(e) => update(ch.id, { title: e.target.value })}
                  placeholder="Chapter title"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/30 mb-3"
                />
                <textarea
                  value={ch.body}
                  onChange={(e) => {
                    update(ch.id, { body: e.target.value });
                    checkSize(e.target.value);
                  }}
                  placeholder="Write the chapter…"
                  rows={6}
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm leading-relaxed text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/30 resize-none"
                />
                <div className="flex justify-end mt-3">
                  {ch.status === 'done' && ch.embed ? (
                    <button
                      onClick={() => navigator.clipboard.writeText(ch.embed!)}
                      className="text-xs px-3 py-1.5 rounded-full glass text-white"
                    >
                      copied
                    </button>
                  ) : (
                    <button
                      disabled={ch.status === 'uploading' || !ch.body.trim()}
                      onClick={() => publishChapter(ch)}
                      className="text-xs px-3 py-1.5 rounded-full bg-[#0A84FF] text-white disabled:opacity-50"
                    >
                      {ch.status === 'uploading' ? '…' : 'seal chapter'}
                    </button>
                  )}
                </div>
                {ch.error && <p className="text-xs text-red-400 mt-2">{ch.error}</p>}
                {ch.embed && <p className="text-[11px] text-neutral-500 mt-2 truncate">Discord-ready · {ch.embed}</p>}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={addChapter}
            className="px-6 py-3 glass rounded-full text-sm text-white"
          >
            add chapter
          </motion.button>
          {chapters.some((c) => c.body.trim()) && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={publishAll}
              className="px-8 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
            >
              seal all ready
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
