import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Echo = {
  id: string;
  text: string;
  status: 'draft' | 'publishing' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function QuietEchoesDeskPage() {
  const { navigate } = useRouter();
  const [echoes, setEchoes] = useState<Echo[]>([{ id: Math.random().toString(36).slice(2, 10), text: '', status: 'draft' }]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#AF52DE');
  const [busy, setBusy] = useState(false);

  const addEcho = useCallback(() => {
    setEchoes((p) => [...p, { id: Math.random().toString(36).slice(2, 10), text: '', status: 'draft' }]);
  }, []);

  const updateEcho = (id: string, text: string) => {
    setEchoes((p) => p.map((e) => e.id === id ? { ...e, text } : e));
  };

  const removeEcho = (id: string) => {
    setEchoes((p) => p.filter((e) => e.id !== id));
  };

  const publish = async () => {
    const toPublish = echoes.filter((e) => e.text.trim() && e.status !== 'done');
    if (!toPublish.length || busy) return;
    setBusy(true);
    for (const echo of toPublish) {
      setEchoes((p) => p.map((e) => e.id === echo.id ? { ...e, status: 'publishing' } : e));
      try {
        // Create a simple text file for the echo
        const blob = new Blob([echo.text], { type: 'text/plain' });
        const file = new File([blob], `${sharedTitle.trim() || 'echo'}-${echo.id}.txt`, { type: 'text/plain' });
        const res = await publishLocalFile(file, {
          caption: echo.text.slice(0, 280),
          color: accent,
          cardTitle: sharedTitle.trim() || 'Quiet Echo',
          meta: { desk: 'quietechoes', accent, kind: 'text' },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setEchoes((p) => p.map((e) =>
          e.id === echo.id
            ? { ...e, status: res.ok ? 'done' : 'error', link, error: res.error }
            : e
        ));
      } catch (err: any) {
        setEchoes((p) => p.map((e) => e.id === echo.id ? { ...e, status: 'error', error: err.message } : e));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-2">Quiet Echoes Desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Compose quiet echoes.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Write short notes. Each publishes as its own Discord-ready share under a shared title and living accent. Staggered Apple springs. Soft presence only — no file limits.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 mb-8">
            <input
              value={sharedTitle}
              onChange={(e) => setSharedTitle(e.target.value)}
              placeholder="Shared title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 w-fit">
              <span className="text-xs text-neutral-500 mr-1">accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-6 rounded cursor-pointer bg-transparent border-0" />
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <AnimatePresence>
              {echoes.map((echo, index) => (
                <motion.div
                  key={echo.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 20, delay: index * 0.04 }}
                  className="glass rounded-2xl p-4 border border-white/5"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] text-neutral-500">echo {index + 1}</span>
                    {echoes.length > 1 && (
                      <button onClick={() => removeEcho(echo.id)} className="text-[10px] text-neutral-500 hover:text-white">remove</button>
                    )}
                  </div>
                  <textarea
                    value={echo.text}
                    onChange={(e) => updateEcho(echo.id, e.target.value)}
                    placeholder="Write a quiet echo…"
                    rows={3}
                    className="w-full bg-transparent text-[14px] text-white placeholder:text-neutral-500 focus:outline-none resize-none"
                  />
                  <div className="mt-2 text-[10px] text-neutral-400">{echo.status}</div>
                  {echo.link && (
                    <button onClick={() => navigate('share', echo.link!.split('/').pop() || '')} className="text-[10px] text-[#AF52DE] mt-1 block truncate">{echo.link}</button>
                  )}
                  {echo.error && <p className="text-[10px] text-red-400 mt-1">{echo.error}</p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <button
            onClick={addEcho}
            className="w-full mb-6 rounded-2xl py-3 text-sm text-neutral-300 border border-dashed border-white/15 hover:border-white/30 transition"
          >
            Add another echo
          </button>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !echoes.some((e) => e.text.trim())}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Publishing echoes…' : 'Publish echoes'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
