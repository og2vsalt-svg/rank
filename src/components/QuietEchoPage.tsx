import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietEchoPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [color, setColor] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ link?: string; error?: string } | null>(null);

  const publish = useCallback(async () => {
    if (busy || !body.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const text = body.trim();
      const blob = new Blob([text], { type: 'text/plain' });
      const file = new File([blob], `${(title.trim() || 'echo').replace(/[^a-z0-9._-]+/gi, '_')}.txt`, { type: 'text/plain' });
      const res = await publishLocalFile(file, {
        caption: text.slice(0, 280),
        color,
        cardTitle: title.trim() || 'Quiet Echo',
        meta: { desk: 'quietecho', kind: 'note' },
      });
      if (res.ok && res.id) {
        setResult({ link: shareUrls(res.id).app });
      } else {
        setResult({ error: res.error || 'Could not settle the echo.' });
      }
    } catch (e: any) {
      setResult({ error: e.message });
    }
    setBusy(false);
  }, [body, title, color, busy]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#64D2FF] mb-2">Quiet Echo</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Write a note. Let it settle.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            A pure text desk. Compose a short echo, choose a living accent, and publish it as a Discord-ready share. Soft notes only — never hard limits.
          </p>

          <div className="space-y-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Echo title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="The quiet words…"
              rows={6}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none"
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-neutral-400">Accent</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
              />
              <span className="text-xs text-neutral-500">{color}</span>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !body.trim()}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#64D2FF] text-black"
          >
            {busy ? 'Settling…' : body.trim() ? 'Publish echo' : 'Write something first'}
          </motion.button>

          {result?.link && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass rounded-2xl p-4">
              <p className="text-sm text-neutral-400 mb-1">Echo ready</p>
              <button onClick={() => navigate('share', result.link!.split('/').pop() || '')} className="text-[#64D2FF] text-sm break-all text-left">{result.link}</button>
              <p className="text-xs text-neutral-500 mt-2">Discord embeds ready on this link</p>
            </motion.div>
          )}
          {result?.error && <p className="text-sm text-red-400 mt-4">{result.error}</p>}
        </motion.div>
      </div>
    </div>
  );
}
