import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietTypewriterPage() {
  const { navigate } = useRouter();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const kb = new Blob([text]).size / 1024;
    return { words, chars, kb };
  }, [text]);

  const onText = useCallback((v: string) => {
    setText(v);
    const kb = new Blob([v]).size / 1024;
    setWarn(kb > 80 ? `Long piece (${kb.toFixed(1)} KB) — may feel slow while sealing. No hard limits.` : null);
  }, []);

  const publish = async () => {
    if (!text.trim() || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    try {
      const name = (title.trim() || 'quiet-note') + '.txt';
      const file = new File([text], name, { type: 'text/plain' });
      const res = await publishLocalFile(file, {
        caption: title.trim() || 'Quiet typewriter note',
        color: '#BF5AF2',
        cardTitle: title.trim() || name,
        meta: { desk: 'quiettypewriter', words: stats.words },
      });
      if (res.ok && res.id) {
        setLink(shareUrls(res.id).app);
        setStatus('done');
      } else {
        setError(res.error || 'seal failed');
        setStatus('error');
      }
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('error');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 24 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#BF5AF2] mb-3 uppercase">Quiet Typewriter</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Write. Seal. Share.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            A different desk from the file vault. Type a quiet piece. Soft length notes only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition"
          />

          <textarea
            value={text}
            onChange={(e) => onText(e.target.value)}
            placeholder="Begin the quiet piece…"
            rows={14}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] leading-relaxed text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none font-serif"
          />

          <div className="flex justify-between text-xs text-neutral-500 mb-6">
            <span>{stats.words} words · {stats.chars} chars</span>
            <span>{stats.kb.toFixed(1)} KB</span>
          </div>

          {warn && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[13px] text-amber-300/90 mb-5 text-center"
            >
              {warn}
            </motion.p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={!text.trim() || status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#BF5AF2] to-[#5E5CE6]"
          >
            {status === 'uploading' ? 'Sealing…' : status === 'done' ? 'Sealed' : 'Seal & share'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 text-center"
              >
                <button
                  onClick={() => navigate('share', link.split('/').pop() || '')}
                  className="text-sm text-[#BF5AF2] underline-offset-4 hover:underline"
                >
                  {link}
                </button>
                <p className="text-xs text-neutral-500 mt-2">Discord embeds ready</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
