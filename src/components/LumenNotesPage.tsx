import { useState } from 'react';
import { motion } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenNotesPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Lumen Note');
  const [body, setBody] = useState('');
  const [caption, setCaption] = useState('a quiet note from rankvault');
  const [color, setColor] = useState('#5E5CE6');
  const [sharing, setSharing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleShare = async () => {
    if (!body.trim()) {
      setError('write something first');
      return;
    }
    setSharing(true);
    setError(null);
    setResult(null);
    try {
      const file = new File([body], (title || 'note') + '.txt', { type: 'text/plain' });
      const pub = await publishLocalFile(file, {
        caption,
        cardTitle: title,
        color,
      });
      if (pub.ok && pub.id) {
        const urls = shareUrls(pub.id);
        setResult({
          name: file.name,
          id: pub.id,
          url: urls.embed,
          size: file.size,
          warn: pub.warn,
        });
      } else {
        setError(pub.error || 'could not share the note');
      }
    } catch (e: any) {
      setError(e?.message || 'share interrupted');
    }
    setSharing(false);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#5E5CE6] text-sm tracking-wide mb-3">lumen notes</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">
            write quietly.<br />share softly.
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Compose a note, shape its embed, then share it as a permanent Discord-ready link. Soft size warnings only.
          </p>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#5E5CE6]/50 transition"
            />
            <label className="block text-xs text-neutral-500">note</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={8}
              placeholder="write your quiet note here..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#5E5CE6]/50 resize-none transition"
            />
            <label className="block text-xs text-neutral-500">caption</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#5E5CE6]/50 transition"
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-12 rounded-2xl cursor-pointer bg-transparent border border-white/10"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass rounded-3xl p-6"
          >
            <p className="text-xs text-neutral-500 mb-3">live embed preview</p>
            <div className="border-l-4 rounded-2xl p-4 bg-black/40" style={{ borderColor: color }}>
              <p className="font-medium text-sm" style={{ color }}>{title || 'Lumen Note'}</p>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">{caption || 'a quiet note from rankvault'}</p>
              <p className="text-[10px] text-neutral-600 mt-3">rankvault · Discord-ready</p>
            </div>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleShare}
            disabled={sharing}
            className="w-full py-3.5 bg-[#5E5CE6] text-white rounded-full text-sm font-medium disabled:opacity-50"
          >
            {sharing ? 'sharing…' : 'share note'}
          </motion.button>

          {error && <p className="text-center text-sm text-red-400">{error}</p>}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-5 flex flex-col gap-3"
            >
              <div>
                <p className="text-sm font-medium">{result.name}</p>
                <p className="text-xs text-neutral-500">{result.size} B</p>
                {result.warn && <p className="text-xs text-amber-400 mt-1">{result.warn}</p>}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(result.url)}
                className="self-start px-4 py-2 rounded-full text-xs font-medium text-white"
                style={{ background: color }}
              >
                copy share link
              </button>
            </motion.div>
          )}
        </div>

        <button
          onClick={() => navigate('home')}
          className="mt-12 text-sm text-neutral-500 hover:text-white transition"
        >
          ← back home
        </button>
      </div>
    </div>
  );
}
