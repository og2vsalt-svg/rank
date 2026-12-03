import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishShare, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function LumenJournalPage() {
  const { navigate } = useRouter();
  const [entries, setEntries] = useState<{ id: string; text: string; title: string }[]>([]);
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);

  useEffect(() => {
    listPublicShares(8).then(setRecent).catch(() => {});
  }, []);

  const addEntry = () => {
    if (!text.trim()) return;
    const id = Date.now().toString(36);
    setEntries((prev) => [...prev, { id, text: text.trim(), title: title.trim() || 'Journal entry' }]);
    setText('');
    setTitle('');
  };

  const publishAll = async () => {
    if (!entries.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const entry of entries) {
      const blob = new Blob([entry.text], { type: 'text/plain' });
      const file = new File([blob], `${entry.title.replace(/[^a-z0-9]/gi, '_')}.txt`, { type: 'text/plain' });
      const dataUrl = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.readAsDataURL(file);
      });
      const res = await publishShare({
        id: entry.id,
        name: entry.title,
        type: 'text/plain',
        size: file.size,
        dataUrl,
        caption: entry.text.slice(0, 140),
      });
      if (res.ok && res.id) {
        outs.push({ id: res.id, embed: `${location.origin}/s/${res.id}`, name: entry.title });
      } else {
        setError(res.error || 'could not publish entry');
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) {
      setEntries([]);
      listPublicShares(8).then(setRecent).catch(() => {});
    }
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen journal</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Quiet pages of light.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Write short notes. They become polished .txt shares in sequence. Soft length notes only. Discord embeds on every link.</p>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Entry title"
            className="w-full bg-transparent text-white outline-none placeholder:text-neutral-600 text-sm"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a quiet page…"
            rows={4}
            className="w-full bg-transparent text-white outline-none placeholder:text-neutral-600 text-sm resize-none"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500">Accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-6 h-6 rounded-full border-0" />
            </div>
            <button onClick={addEntry} disabled={!text.trim()} className="px-4 py-2 glass rounded-full text-xs text-white disabled:opacity-40">Add page</button>
          </div>
        </div>

        {entries.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-neutral-500">Pages ready ({entries.length})</p>
            {entries.map((e) => (
              <div key={e.id} className="glass rounded-2xl px-4 py-3 text-sm text-neutral-300">
                <span className="text-white">{e.title}</span> — {e.text.slice(0, 60)}{e.text.length > 60 ? '…' : ''}
              </div>
            ))}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!entries.length || busy}
          onClick={publishAll}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Binding pages…' : 'Publish journal links'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 text-center">Discord-ready journal links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all">{r.embed}</p>
                  <div className="flex gap-2">
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                    <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent pages</p>
            <div className="space-y-2">
              {recent.slice(0, 6).map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ x: 2 }}
                  onClick={() => navigate('share', s.id)}
                  className="w-full text-left glass rounded-2xl px-4 py-3 text-sm"
                >
                  <span className="text-white">{s.name}</span>
                  <span className="text-neutral-500 text-xs ml-2">{s.caption?.slice(0, 40) || ''}</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
