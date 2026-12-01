import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function MarkdownForgePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [md, setMd] = useState('# Quiet note\n\nWrite something that wants to live as a file.');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; link: string; warn?: string } | null>(null);
  const [error, setError] = useState('');

  const publish = async () => {
    if (busy || !md.trim()) return;
    setBusy(true);
    setError('');
    const name = (title.trim() || 'note') + '.md';
    const blob = new Blob([md], { type: 'text/markdown' });
    const file = new File([blob], name, { type: 'text/markdown' });
    const res = await publishLocalFile(file, {
      caption: title.trim() || 'Markdown note',
      color: accent,
      cardTitle: name,
      meta: { desk: 'markdownforge', chars: md.length },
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

  const charCount = md.length;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">markdown forge</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Notes that become files.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">Write markdown. Publish it as a clean .md share with a polished Discord embed. Soft length notes only. No hard limits.</p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <textarea
            value={md}
            onChange={(e) => setMd(e.target.value)}
            rows={12}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white font-mono placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 resize-y"
          />

          <div className="flex items-center justify-between mb-6 text-xs text-neutral-500">
            <span>{charCount.toLocaleString()} characters</span>
            {charCount > 50000 && <span className="text-amber-300/80">long note — may feel slow to open on some devices. nothing is blocked.</span>}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !md.trim()}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'forging…' : 'publish markdown & copy link'}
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
