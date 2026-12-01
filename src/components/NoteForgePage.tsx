import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function NoteForgePage() {
  const { navigate } = useRouter();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('note');
  const [color, setColor] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'forging' | 'done'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const forge = useCallback(async () => {
    if (!text.trim() || status === 'forging') return;
    setStatus('forging');
    const blob = new Blob([text], { type: 'text/plain' });
    const file = new File([blob], `${title.trim() || 'note'}.txt`, { type: 'text/plain' });
    const soft = text.length > 50000 ? 'Long note — may feel slow to process. No hard limits.' : null;
    setWarn(soft);
    try {
      const res = await publishLocalFile(file, {
        caption: text.slice(0, 280),
        color,
        cardTitle: title.trim() || 'note',
        meta: { desk: 'noteforge', chars: text.length },
      });
      if (res.ok && res.id) {
        setLink(shareUrls(res.id).app);
        setStatus('done');
      } else {
        setStatus('idle');
      }
    } catch {
      setStatus('idle');
    }
  }, [text, title, color, status]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Note Forge</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Text into a share.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Write a short note. It becomes a quiet .txt file with a polished Discord embed. Soft length warnings only.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write the note…"
            rows={8}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <label className="text-sm text-neutral-400">Accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
            <span className="text-xs text-neutral-500 ml-auto">{text.length} chars</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 text-center">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={forge}
            disabled={!text.trim() || status === 'forging'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#0A84FF]"
          >
            {status === 'forging' ? 'Forging…' : status === 'done' ? 'Forged' : 'Forge note'}
          </motion.button>

          {link && (
            <div className="mt-5 text-center">
              <button
                onClick={() => navigate('share', link.split('/').pop() || '')}
                className="text-sm text-[#0A84FF] underline-offset-2 hover:underline"
              >
                {link}
              </button>
              <p className="text-xs text-neutral-500 mt-1">Discord embeds ready</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
