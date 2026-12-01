import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function NoteLoomPage() {
  const { navigate } = useRouter();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('note');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; link: string; warn?: string } | null>(null);
  const [error, setError] = useState('');

  const publish = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError('');
    const blob = new Blob([text], { type: 'text/plain' });
    const file = new File([blob], `${title.trim() || 'note'}.txt`, { type: 'text/plain' });
    const res = await publishLocalFile(file, {
      caption: text.slice(0, 140),
      color: accent,
      cardTitle: title.trim() || 'note',
      meta: { desk: 'noteloom' },
    });
    setBusy(false);
    if (res.ok && res.id) {
      const link = shareUrls(res.id).embed;
      setResult({ id: res.id, link, warn: res.warn || undefined });
      try { await navigator.clipboard.writeText(link); } catch {}
    } else {
      setError(res.error || 'could not publish');
    }
  };

  const lengthWarn = text.length > 4000;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">note loom</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Write, then share.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">
            Turn a short note into a polished .txt file link. Live Discord preview. Soft length notes only. No hard limits.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your note…"
            rows={6}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent</span>
            <span className="ml-auto text-xs text-neutral-500">{text.length} chars</span>
          </div>

          {lengthWarn && (
            <p className="text-xs text-amber-300/80 mb-4">long note — may feel slow to open in some clients. nothing is blocked.</p>
          )}

          <div className="glass rounded-2xl p-4 mb-6 border border-white/5">
            <p className="text-[11px] text-neutral-500 mb-2">discord preview</p>
            <div className="flex gap-3">
              <div className="w-1 rounded-full" style={{ background: accent }} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{title.trim() || 'note'}.txt</p>
                <p className="text-xs text-neutral-400 line-clamp-2 mt-1">{text.slice(0, 140) || 'Your note appears here…'}</p>
                <p className="text-[10px] text-neutral-600 mt-2">rankvault</p>
              </div>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!text.trim() || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'publishing…' : 'publish & copy link'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {result && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass rounded-2xl p-5">
                <p className="text-xs text-neutral-500 mb-2">discord embed ready — link copied</p>
                <p className="text-sm text-[#0A84FF] break-all mb-3">{result.link}</p>
                {result.warn && <p className="text-xs text-amber-300/70 mb-3">{result.warn}</p>}
                <button onClick={() => navigate('share', result.id)} className="text-xs text-white underline">view share</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
