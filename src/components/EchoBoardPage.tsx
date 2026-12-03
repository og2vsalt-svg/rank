import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function EchoBoardPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'posting' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listPublicShares(36);
    setShares(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const post = async () => {
    if (status === 'posting') return;
    if (!note.trim() && !file) return;
    setStatus('posting');
    setError(null);
    try {
      if (file) {
        const res = await publishLocalFile(file, {
          caption: note.trim() || file.name,
          color: '#0A84FF',
          cardTitle: file.name,
          meta: { desk: 'echoboard' },
        });
        if (!res.ok) throw new Error(res.error || 'upload failed');
      } else if (note.trim()) {
        const blob = new Blob([note.trim()], { type: 'text/plain' });
        const f = new File([blob], 'note.txt', { type: 'text/plain' });
        const res = await publishLocalFile(f, {
          caption: note.trim().slice(0, 120),
          color: '#0A84FF',
          cardTitle: 'Quiet note',
          meta: { desk: 'echoboard', note: true },
        });
        if (!res.ok) throw new Error(res.error || 'note failed');
      }
      setNote('');
      setFile(null);
      setStatus('done');
      setTimeout(() => setStatus('idle'), 1200);
      await load();
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('idle');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Echo Board</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Living echoes.</h1>
          <p className="text-neutral-400 text-[15.5px] max-w-lg mx-auto">
            Post a quiet note or drop a local file. It joins the public board as a polished share. Soft size warnings only. Every link ships with Discord embeds. Apple-style springs on frosted glass.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22, delay: 0.05 }}
          className="glass rounded-[32px] p-6 md:p-8 border border-white/5 mb-10"
        >
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write a quiet note..."
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <button
              onClick={() => inputRef.current?.click()}
              className="text-sm text-neutral-400 hover:text-white px-4 py-2 rounded-full border border-white/10"
            >
              {file ? file.name.slice(0, 28) : 'Drop a file'}
            </button>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={post}
              disabled={status === 'posting' || (!note.trim() && !file)}
              className="ml-auto rounded-2xl px-6 py-3 text-[15px] font-medium text-white disabled:opacity-40 bg-[#0A84FF] shadow-lg"
            >
              {status === 'posting' ? 'Posting...' : status === 'done' ? 'Posted' : 'Echo'}
            </motion.button>
          </div>
          {file && file.size > 40 * 1024 * 1024 && (
            <p className="text-[13px] text-amber-300/80 mt-3 text-center">Large file — may feel slow. No hard limits.</p>
          )}
          {error && <p className="text-sm text-red-400 mt-3 text-center">{error}</p>}
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 text-sm">opening board...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {shares.map((s, i) => (
                <motion.button
                  key={s.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20, delay: i * 0.03 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-3xl p-5 text-left border border-white/5 hover:border-[#0A84FF]/30 transition"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: s.color || '#0A84FF' }} />
                    <p className="text-[13px] text-neutral-400 truncate">{s.name}</p>
                  </div>
                  <p className="text-[15px] text-white line-clamp-2 mb-3">{s.caption || s.name}</p>
                  <p className="text-xs text-neutral-500">{new Date(s.createdAt || '').toLocaleDateString()}</p>
                  <p className="text-xs text-[#0A84FF] mt-2">Discord embeds ready</p>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
