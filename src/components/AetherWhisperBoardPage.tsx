import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';

interface Whisper {
  id: string;
  body: string;
  accent: string;
  created_at: string;
}

export default function AetherWhisperBoardPage() {
  const { navigate } = useRouter();
  const [body, setBody] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [whispers, setWhispers] = useState<Whisper[]>([]);
  const [posting, setPosting] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    fetchWhispers();
  }, []);

  async function fetchWhispers() {
    try {
      const res = await fetch('/api/whisper');
      if (res.ok) {
        const data = await res.json();
        setWhispers(Array.isArray(data) ? data : []);
      } else {
        setNote('Could not load whispers.');
      }
    } catch (e) {
      console.error(e);
      setNote('Network quiet for a moment.');
    }
  }

  async function postWhisper() {
    const trimmed = body.trim();
    if (!trimmed) {
      setNote('Write a quiet thought first.');
      return;
    }
    if (trimmed.length > 280) {
      setNote('Soft note: keep under 280 characters for best performance.');
      return;
    }
    setPosting(true);
    setNote('');
    try {
      const res = await fetch('/api/whisper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: trimmed, accent }),
      });
      if (res.ok) {
        setBody('');
        setNote('Whisper placed quietly.');
        fetchWhispers();
      } else {
        const err = await res.json().catch(() => ({}));
        setNote(err.error || 'Could not place whisper.');
      }
    } catch {
      setNote('Network quiet for a moment.');
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white">
      <div className="max-w-2xl mx-auto px-6 pt-24 pb-16">
        <motion.button
          whileHover={{ x: -4 }}
          onClick={() => navigate('')}
          className="text-sm text-neutral-500 hover:text-white mb-8 inline-flex items-center gap-2"
        >
          ← back
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase mb-2">aether board</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3">Quiet whispers.</h1>
          <p className="text-neutral-400 mb-10">Public short notes stored in the database. Soft character guidance only — never hard limits. Apple-style springs throughout.</p>

          <div className="glass rounded-3xl p-6 mb-10 space-y-4 backdrop-blur-xl bg-white/5 border border-white/10">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="a quiet thought…"
              className="w-full bg-transparent text-lg outline-none resize-none placeholder:text-neutral-600 min-h-[110px]"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-8 h-8 rounded-full border-0 cursor-pointer"
                  title="accent color"
                />
                <span className="text-xs text-neutral-500">{body.length} characters</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={postWhisper}
                disabled={posting}
                className="px-6 py-2.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-50"
              >
                {posting ? 'placing…' : 'place whisper'}
              </motion.button>
            </div>
            {note && <p className="text-xs text-neutral-500">{note}</p>}
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {whispers.map((w, i) => (
                <motion.div
                  key={w.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ delay: Math.min(i * 0.025, 0.4), type: 'spring', stiffness: 140, damping: 18 }}
                  className="glass rounded-2xl p-5 backdrop-blur-xl bg-white/5 border border-white/10"
                  style={{ borderLeft: `3px solid ${w.accent || '#0A84FF'}` }}
                >
                  <p className="text-[15px] leading-relaxed">{w.body}</p>
                  <p className="text-xs text-neutral-600 mt-2">
                    {new Date(w.created_at).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
            {whispers.length === 0 && (
              <p className="text-center text-neutral-600 text-sm py-12">No whispers yet. Place the first quiet voice.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
