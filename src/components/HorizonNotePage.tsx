import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function HorizonNotePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [accent, setAccent] = useState('#AF52DE');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);

  useEffect(() => {
    listPublicShares(4).then(setRecent).catch(() => {});
  }, []);

  const publish = async () => {
    if (!body.trim()) return;
    setBusy(true);
    setError('');
    setResult(null);
    const name = (title.trim() || 'horizon-note') + '.txt';
    const file = new File([body], name, { type: 'text/plain' });
    const res = await publishLocalFile(file, {
      caption: body.slice(0, 180),
      color: accent,
      cardTitle: title.trim() || 'Horizon note',
    });
    if (res.ok && res.id && res.embed) {
      setResult({ id: res.id, embed: res.embed, warn: res.warn });
      listPublicShares(4).then(setRecent).catch(() => {});
    } else {
      setError(res.error || 'could not publish note');
    }
    setBusy(false);
  };

  const long = body.length > 8000;

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 105, damping: 21 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#AF52DE] uppercase">horizon note</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Quiet text shares.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Write a short note. It becomes a polished .txt file with Discord embeds. Soft length notes only.</p>
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write the note…"
          rows={8}
          className="w-full glass rounded-3xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600 resize-none"
        />

        {long && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Long note — publishing may feel slightly slower. No hard limits.
          </motion.p>
        )}

        <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
          <span className="text-xs text-neutral-500">Accent</span>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
          <span className="text-xs text-neutral-400">{accent}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!body.trim() || busy}
          onClick={publish}
          className="w-full py-4 bg-[#AF52DE] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Forging quietly…' : 'Publish as share'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {result && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-5 space-y-3">
              <p className="text-xs text-neutral-500 text-center">Discord-ready note link</p>
              <p className="text-sm text-white break-all">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard.writeText(result.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                <button onClick={() => navigate('share', result.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-4">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-3">Recent horizon notes</p>
            <div className="grid grid-cols-2 gap-2">
              {recent.map((s) => (
                <motion.button key={s.id} whileHover={{ y: -2 }} onClick={() => navigate('share', s.id)} className="glass rounded-2xl p-3 text-left">
                  <p className="text-xs text-white truncate">{s.name}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
