import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Whisper = {
  id: string;
  text: string;
  accent: string;
  status: 'draft' | 'publishing' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function WhisperBoardPage() {
  const { navigate } = useRouter();
  const [whispers, setWhispers] = useState<Whisper[]>([]);
  const [newText, setNewText] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [sharedTitle, setSharedTitle] = useState('Quiet Whisper');
  const [busy, setBusy] = useState(false);

  const addWhisper = () => {
    if (!newText.trim()) return;
    setWhispers((p) => [
      ...p,
      {
        id: Math.random().toString(36).slice(2, 10),
        text: newText.trim(),
        accent,
        status: 'draft',
      },
    ]);
    setNewText('');
  };

  const publishAll = async () => {
    if (!whispers.length || busy) return;
    setBusy(true);
    for (const w of whispers) {
      if (w.status === 'done') continue;
      setWhispers((p) => p.map((i) => i.id === w.id ? { ...i, status: 'publishing' } : i));
      try {
        const blob = new Blob([w.text], { type: 'text/plain' });
        const file = new File([blob], `${sharedTitle || 'whisper'}.txt`, { type: 'text/plain' });
        const res = await publishLocalFile(file, {
          caption: w.text.slice(0, 280),
          color: w.accent,
          cardTitle: sharedTitle,
          meta: { desk: 'whisperboard', whisper: true },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setWhispers((p) => p.map((i) =>
          i.id === w.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
      } catch (e: any) {
        setWhispers((p) => p.map((i) => i.id === w.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-[#FF9F0A]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Whisper Board</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet text whispers.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Compose short text whispers on a refined board. Each becomes its own Discord-ready share link uploaded to the public database. Staggered Apple spring animations. Distinct from pure file vaults — soft text focus with living accents. No size limits on notes.
          </p>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Shared board title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FF9F0A]/40 transition"
          />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Whisper accent</span>
          </div>

          <div className="flex gap-3 mb-6">
            <textarea
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Write a quiet whisper…"
              rows={2}
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9F0A]/40 transition resize-none"
            />
            <button
              onClick={addWhisper}
              className="px-5 rounded-2xl text-sm font-medium text-white self-end"
              style={{ background: accent }}
            >
              Add
            </button>
          </div>

          <AnimatePresence>
            {whispers.map((w, idx) => (
              <motion.div
                key={w.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 210, damping: 23, delay: idx * 0.03 }}
                className="glass rounded-2xl p-4 mb-3 border border-white/5"
                style={{ borderColor: w.accent + '30' }}
              >
                <p className="text-sm text-white leading-relaxed mb-2">{w.text}</p>
                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <span>{w.status}</span>
                  {w.link && (
                    <button onClick={() => navigate('share', w.link!.split('/').pop() || '')} className="text-orange-400 truncate max-w-[180px]">{w.link}</button>
                  )}
                  {w.error && <span className="text-red-400">{w.error}</span>}
                  <button onClick={() => setWhispers((p) => p.filter((i) => i.id !== w.id))} className="hover:text-white">remove</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {whispers.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.985 }}
              whileHover={{ scale: 1.005 }}
              onClick={publishAll}
              disabled={busy}
              className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-4"
              style={{ background: accent }}
            >
              {busy ? 'Whispering…' : `Publish ${whispers.length} whisper${whispers.length === 1 ? '' : 's'}`}
            </motion.button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
