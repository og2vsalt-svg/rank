import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function EchoComposerPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [color, setColor] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const publish = async () => {
    if (!body.trim() || busy) return;
    setBusy(true);
    setError(null);
    setLink(null);
    const text = body.trim();
    if (text.length > 200_000) setWarn('Long note may feel slow to publish. No hard limits.');
    try {
      const file = new File([text], (title.trim() || 'echo') + '.txt', { type: 'text/plain' });
      const res = await publishLocalFile(file, {
        caption: title.trim() || 'Quiet echo',
        color,
        cardTitle: title.trim() || 'Echo',
        meta: { desk: 'echocomposer', accent: color },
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
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#64D2FF] mb-2">Echo Composer</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Quiet text desk.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Compose a note and publish it as a Discord-ready share. Soft notes only. No hard limits.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition mb-4"
          />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your echo…"
            rows={10}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none mb-4"
          />

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-2xl px-4 py-3">
              <span className="text-xs text-neutral-400">Accent</span>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-6 rounded cursor-pointer bg-transparent border-0" />
            </div>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4">{warn}</p>}
          {error && <p className="text-sm text-red-400 mb-4">{error}</p>}
          {link && (
            <div className="mb-6">
              <p className="text-xs text-neutral-500 mb-1">Discord-ready link</p>
              <button onClick={() => navigate('share', link.split('/').pop() || '')} className="text-sm text-[#64D2FF] break-all text-left">{link}</button>
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !body.trim()}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl"
            style={{ background: color }}
          >
            {busy ? 'Publishing…' : 'Publish echo'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
