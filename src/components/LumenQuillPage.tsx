import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const spring = { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.85 };

export default function LumenQuillPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);

  const publish = useCallback(async () => {
    if (!body.trim() || publishing) return;
    setPublishing(true);
    const text = title ? `${title}\n\n${body}` : body;
    const file = new File([text], (title || 'note').replace(/[^a-z0-9._-]/gi, '_') + '.txt', { type: 'text/plain' });
    const res = await publishLocalFile(file, {
      caption: title || 'A quiet note',
      color: accent,
      cardTitle: title || 'Untitled note',
      meta: { source: 'lumen-quill', kind: 'note' },
    });
    if (res.ok && res.id && res.embed) {
      setResult({ id: res.id, embed: res.embed, warn: res.warn });
      setTitle('');
      setBody('');
    }
    setPublishing(false);
  }, [title, body, accent, publishing]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-widest text-[#BF5AF2] uppercase mb-2">Lumen Quill</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-none">Write quietly.</h1>
          <p className="text-neutral-400 mt-3 text-base max-w-md mx-auto">
            A refined notebook. Compose notes, publish with living accent. Soft performance notes only. Polished Discord embeds on every link.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={spring}
          className="glass rounded-[40px] p-8 border border-white/5 space-y-5"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder:text-neutral-500 text-base focus:outline-none focus:border-[#BF5AF2]/50 transition"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your note…"
            rows={10}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder:text-neutral-500 text-sm focus:outline-none focus:border-[#BF5AF2]/50 transition resize-none leading-relaxed"
          />
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-500">Living accent</label>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-11 h-9 rounded-lg bg-transparent border-0 cursor-pointer" />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={spring}
            disabled={publishing || !body.trim()}
            onClick={publish}
            className="w-full rounded-2xl py-4 font-medium text-sm text-white disabled:opacity-50 shadow-lg"
            style={{ background: accent }}
          >
            {publishing ? 'Publishing note…' : 'Publish note to vault'}
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={spring}
              className="mt-8 glass rounded-3xl p-6 border border-white/5"
            >
              <p className="text-sm font-medium text-white">Note published. Discord embed ready.</p>
              {result.warn && <p className="text-xs text-amber-400/90 mt-1">{result.warn}</p>}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => navigator.clipboard.writeText(result.embed)}
                  className="px-4 py-2 glass rounded-full text-xs text-white hover:bg-white/10"
                >
                  Copy link
                </button>
                <button
                  onClick={() => navigate('share', result.id)}
                  className="px-4 py-2 text-white rounded-full text-xs"
                  style={{ background: accent }}
                >
                  Open share
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-xs text-neutral-600 mt-16">
          Soft size warnings only. No hard limits. Continuous refinement with Apple-style springs. Human-crafted.
        </p>
      </div>
    </div>
  );
}
