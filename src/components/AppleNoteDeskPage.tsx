import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useRouter } from './Router';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function AppleNoteDeskPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [embedLink, setEmbedLink] = useState('');
  const [warn, setWarn] = useState('');

  const drop = async () => {
    if (!note.trim()) return;
    setBusy(true);
    setWarn('');
    const safe = (title.trim() || 'note').replace(/[^a-z0-9._-]/gi, '_') + '.txt';
    const file = new File([note], safe, { type: 'text/plain' });
    if (file.size > 40 * 1024 * 1024) setWarn('chunky note — may feel slow. no hard limit.');
    const res = await publishLocalFile(file, {
      caption: note.slice(0, 240),
      cardTitle: title.trim() || 'Apple note',
      color: accent,
      author: 'apple desk',
    });
    if (res.ok && res.id) {
      const url = shareUrls(res.id).embed;
      setEmbedLink(url);
      try { await navigator.clipboard.writeText(url); } catch {}
    } else {
      setWarn(res.error || 'could not share');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12"
        >
          <p className="text-[13px] text-[#0A84FF] mb-2">apple note desk</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Drop a note. Let it travel.</h1>
          <p className="text-neutral-400 text-sm mb-8 leading-relaxed">A quiet desk for pure text. It publishes to the share database with polished Discord embeds. Soft size warnings only. Prior features stay intact. No boosting.</p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Your note…"
            rows={9}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <label className="text-xs text-neutral-500">Accent</label>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full border border-white/10 cursor-pointer" />
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy || !note.trim()}
            onClick={drop}
            className="w-full rounded-2xl py-3.5 bg-[#0A84FF] text-white font-medium disabled:opacity-50"
          >
            {busy ? 'publishing…' : 'Share note'}
          </motion.button>

          <AnimatePresence>
            {embedLink && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 glass rounded-2xl p-4 text-center"
              >
                <p className="text-sm text-white mb-2">Link copied</p>
                <p className="text-xs text-neutral-400 break-all mb-3">{embedLink}</p>
                <button onClick={() => navigate('share', embedLink.split('/').pop() || '')} className="text-sm text-[#0A84FF]">Open share</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
