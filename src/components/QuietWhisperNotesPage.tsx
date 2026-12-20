import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishShare, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietWhisperNotesPage() {
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const publish = async () => {
    if (!note.trim() || busy) return;
    setBusy(true);
    setError(null);
    setLink(null);
    const size = new Blob([note]).size;
    setWarn(size > 100_000 ? 'Long whisper — may feel slower to publish. No hard limits.' : null);
    try {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const dataUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(note)}`;
      const res = await publishShare({
        id,
        name: title.trim() || 'Quiet whisper',
        type: 'text/plain',
        size,
        dataUrl,
        caption: note.trim().slice(0, 280),
        author: 'whisper',
      });
      if (res.ok && res.id) {
        setLink(shareUrls(res.id).app);
      } else {
        setError(res.error || 'Could not publish');
      }
    } catch (e: any) {
      setError(e.message || 'Publish failed');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-10 border border-white/5"
        >
          <p className="text-[13px] text-[#AF52DE] mb-2">Quiet Whisper Notes</p>
          <h1 className="text-3xl font-semibold tracking-tight mb-3 text-white">Soft text shares.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-6">
            Write a short note or longer text. Publish it as a quiet share with polished Discord embeds. Different from file vaults — pure text, no files required. Soft size warnings only. Apple-style springs. All prior features stay intact.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#AF52DE]/40"
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Your quiet whisper…"
            rows={6}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#AF52DE]/40 transition resize-none"
          />

          {warn && <p className="text-xs text-amber-300/80 mb-3">{warn}</p>}
          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 glass rounded-2xl text-xs"
              >
                <p className="text-neutral-400 mb-1">Published</p>
                <button onClick={() => navigate('share', link.split('/').pop() || '')} className="text-[#AF52DE] truncate block text-left">{link}</button>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !note.trim()}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40 bg-[#AF52DE]"
          >
            {busy ? 'Whispering…' : 'Publish whisper'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
