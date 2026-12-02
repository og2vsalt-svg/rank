import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function QuietBoardPage() {
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [posts, setPosts] = useState<CloudMeta[]>([]);
  const [error, setError] = useState('');

  const refresh = useCallback(() => {
    listPublicShares(24).then((shares) => {
      setPosts(shares.filter((s) => s.meta?.kind === 'quiet-board' || s.caption));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 8000);
    return () => clearInterval(id);
  }, [refresh]);

  const post = async () => {
    if (!note.trim() && !file) return;
    setBusy(true);
    setError('');
    try {
      if (file) {
        const res = await publishLocalFile(file, {
          caption: note.trim() || undefined,
          cardTitle: file.name,
          meta: { kind: 'quiet-board' },
        });
        if (!res.ok) throw new Error(res.error);
      } else {
        // pure note as text file
        const blob = new Blob([note], { type: 'text/plain' });
        const textFile = new File([blob], 'note.txt', { type: 'text/plain' });
        const res = await publishLocalFile(textFile, {
          caption: note.trim(),
          cardTitle: 'Quiet note',
          meta: { kind: 'quiet-board' },
        });
        if (!res.ok) throw new Error(res.error);
      }
      setNote('');
      setFile(null);
      refresh();
    } catch (e: any) {
      setError(e.message || 'could not post');
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet board</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">A living board.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Post a short note or drop a file. Soft size warnings only. Every post becomes a polished Discord-ready share.</p>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write a quiet note…"
            rows={3}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-600 resize-none"
          />
          <div className="flex items-center justify-between">
            <label className="text-xs text-neutral-500 cursor-pointer">
              {file ? file.name : 'Optional file'}
              <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={busy || (!note.trim() && !file)}
              onClick={post}
              className="px-6 py-2 bg-[#0A84FF] text-white rounded-full text-xs font-medium disabled:opacity-40"
            >
              {busy ? 'Posting…' : 'Post'}
            </motion.button>
          </div>
          {file && file.size > 40 * 1024 * 1024 && (
            <p className="text-xs text-amber-400">Large file — may feel slow. No hard limits.</p>
          )}
        </div>

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

        <div>
          <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent quiet posts</p>
          <div className="space-y-3">
            <AnimatePresence>
              {posts.map((p) => (
                <motion.button
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  whileHover={{ y: -2 }}
                  onClick={() => navigate('share', p.id)}
                  className="w-full glass rounded-2xl p-4 text-left"
                >
                  <p className="text-sm text-white">{p.caption || p.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{p.name} · {new Date(p.createdAt || '').toLocaleString()}</p>
                </motion.button>
              ))}
            </AnimatePresence>
            {posts.length === 0 && <p className="text-xs text-neutral-500 text-center py-8">The board is quiet.</p>}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
