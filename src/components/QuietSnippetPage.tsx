import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietSnippetPage() {
  const { navigate } = useRouter();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('quiet note');
  const [accent, setAccent] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [link, setLink] = useState<{ id: string; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const publish = async () => {
    if (!text.trim() || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    setLink(null);
    try {
      const file = new File([text], `${title || 'snippet'}.txt`, { type: 'text/plain' });
      const res = await publishLocalFile(file, {
        caption: title.trim() || 'quiet snippet',
        color: accent,
        cardTitle: title || 'snippet',
        meta: { desk: 'snippet', accent },
      });
      if (res.ok && res.id) {
        setLink({ id: res.id, url: shareUrls(res.id).app });
        setStatus('done');
      } else {
        setError(res.error || 'could not share');
        setStatus('idle');
      }
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('idle');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Quiet Snippet</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Write quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Share a short note or code snippet. Soft size warnings only for attached files later. Every link ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full mb-4 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your quiet snippet…"
            rows={10}
            className="w-full mb-5 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-y font-mono"
          />

          <div className="flex gap-3 mb-5 items-center">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <span className="text-sm text-neutral-500">Accent for the embed</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!text.trim() || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {status === 'uploading' ? 'Sharing…' : status === 'done' ? 'Shared' : 'Share snippet'}
          </motion.button>

          {link && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-center"
            >
              <button
                onClick={() => navigate('share', link.id)}
                className="text-sm text-[#0A84FF] hover:underline"
              >
                {link.url}
              </button>
              <p className="text-xs text-neutral-500 mt-2">Discord embed ready</p>
            </motion.div>
          )}
          {error && <p className="mt-4 text-sm text-red-400 text-center">{error}</p>}
        </motion.div>
      </div>
    </div>
  );
}
