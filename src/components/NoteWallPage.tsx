import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function NoteWallPage() {
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [author, setAuthor] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'posting' | 'done'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [notes, setNotes] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(24).then((all) => {
      setNotes(all.filter((s) => s.type === 'text/plain' || (s.name || '').endsWith('.txt')));
    }).finally(() => setLoading(false));
  }, []);

  const post = async () => {
    if (!note.trim() || status === 'posting') return;
    setStatus('posting');
    setLink(null);
    const blob = new Blob([note], { type: 'text/plain' });
    const file = new File([blob], `note-${Date.now().toString(36)}.txt`, { type: 'text/plain' });
    const res = await publishLocalFile(file, {
      caption: note.slice(0, 140),
      author: author.trim() || undefined,
      color: accent,
      cardTitle: note.slice(0, 40) || 'Note',
      meta: { desk: 'notewall' },
    });
    if (res.ok && res.id) {
      setLink(shareUrls(res.id).app);
      setStatus('done');
      setNote('');
      // refresh list
      listPublicShares(24).then((all) => {
        setNotes(all.filter((s) => s.type === 'text/plain' || (s.name || '').endsWith('.txt')));
      });
    } else {
      setStatus('idle');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Note Wall</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet notes.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Write a short note. It becomes a polished .txt share with Discord embeds. Soft length notes only.
          </p>

          <div className="flex gap-3 mb-4">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name (optional)"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            />
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Leave a quiet note on the wall…"
            rows={5}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none mb-5"
          />

          {note.length > 2000 && <p className="text-[13px] text-amber-300/80 mb-4 text-center">Long note — may feel slow. No hard limits.</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={post}
            disabled={!note.trim() || status === 'posting'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {status === 'posting' ? 'Posting…' : status === 'done' ? 'Posted' : 'Post to the wall'}
          </motion.button>

          {link && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-center">
              <button onClick={() => navigate('share', link.split('/').pop() || '')} className="text-sm text-[#0A84FF] hover:underline">
                {link}
              </button>
              <p className="text-xs text-neutral-500 mt-2">Discord embeds ready</p>
            </motion.div>
          )}
        </motion.div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-4 text-center">Recent notes</h2>
          {loading ? (
            <p className="text-center text-neutral-500">loading…</p>
          ) : notes.length === 0 ? (
            <p className="text-center text-neutral-500">No notes yet.</p>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {notes.map((n) => (
                  <motion.button
                    key={n.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => navigate('share', n.id)}
                    className="glass w-full text-left rounded-3xl p-5 border border-white/5 hover:border-white/15"
                  >
                    <p className="text-sm text-white line-clamp-3">{n.caption || n.name}</p>
                    <p className="text-xs text-neutral-500 mt-2">{n.author || 'anonymous'} · Discord-ready</p>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
