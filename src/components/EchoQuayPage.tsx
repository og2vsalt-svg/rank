import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function EchoQuayPage() {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);

  const refresh = async () => {
    const list = await listPublicShares(12);
    setRecent(list);
  };

  useEffect(() => { refresh(); }, []);

  const onFile = (f: File | null) => {
    setFile(f);
    setLink(null);
    setErr('');
    setWarn(f && f.size > 40 * 1024 * 1024 ? 'Large drop. May feel slow to settle. No hard limit.' : null);
  };

  const share = async () => {
    if (!file && !caption.trim()) return setErr('add a file or a note');
    setBusy(true);
    setErr('');
    setLink(null);
    try {
      if (file) {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || undefined,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'echoquay' },
        });
        if (res.ok && res.embed) setLink(res.embed);
        else setErr(res.error || 'upload failed');
        setFile(null);
      }
      if (caption.trim() && !file) {
        // pure note as text file
        const blob = new Blob([caption.trim()], { type: 'text/plain' });
        const noteFile = new File([blob], 'note.txt', { type: 'text/plain' });
        const res = await publishLocalFile(noteFile, {
          caption: caption.trim(),
          color: accent,
          cardTitle: 'quiet note',
          meta: { desk: 'echoquay', kind: 'note' },
        });
        if (res.ok && res.embed) setLink(res.embed);
        else setErr(res.error || 'note failed');
      }
      setCaption('');
      await refresh();
    } catch (e: any) {
      setErr(e?.message || 'slowed');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen bg-[#0b0b0d]">
      <Navbar />
      <div className="pt-32 pb-24 px-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[30px] p-8 shadow-2xl mb-10"
        >
          <p className="text-[13px] font-medium tracking-wide mb-1" style={{ color: accent }}>Echo Quay</p>
          <h1 className="text-[28px] font-semibold tracking-tight mb-3">Arrivals echo quietly.</h1>
          <p className="text-neutral-400 text-[14px] leading-relaxed mb-6">
            Drop a local file or write a short note. Both become polished share links with Discord embeds. Soft size warnings only. Apple-style springs and frosted glass. Prior desks stay untouched.
          </p>

          <label className="block mb-4 text-[13px] text-neutral-300 cursor-pointer hover:text-white">
            {file ? file.name : 'Attach local file (optional)'}
            <input type="file" className="hidden" onChange={(e) => onFile(e.target.files?.[0] || null)} />
          </label>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional note or caption…"
            rows={3}
            className="w-full bg-black/20 border border-white/10 rounded-[18px] px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-4 resize-none focus:outline-none focus:border-white/20"
          />

          <div className="flex items-center gap-4 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-400">Accent</span>
          </div>

          {warn && <p className="text-[12px] text-amber-300/90 mb-3">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.96 }}
            whileHover={{ scale: 1.02 }}
            onClick={share}
            disabled={busy || (!file && !caption.trim())}
            className="w-full rounded-[18px] py-3.5 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-lg"
            style={{ background: accent }}
          >
            {busy ? 'Echoing…' : 'Share to quay'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.a initial={{ opacity: 0 }} animate={{ opacity: 1 }} href={link} className="block mt-4 text-[13px] break-all" style={{ color: accent }}>
                {link}
              </motion.a>
            )}
            {err && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-[12px] text-red-400">{err}</motion.p>}
          </AnimatePresence>
        </motion.div>

        <div className="space-y-3">
          <h2 className="text-[13px] font-medium text-neutral-400 mb-2">Recent arrivals</h2>
          {recent.map((s, i) => (
            <motion.a
              key={s.id}
              href={`/s/${s.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, type: 'spring', stiffness: 100, damping: 18 }}
              className="block glass rounded-[20px] p-5 hover:bg-white/5 transition"
            >
              <p className="text-[15px] text-neutral-100 truncate">{s.name || s.cardTitle || 'share'}</p>
              {s.caption && <p className="text-[13px] text-neutral-400 mt-1 line-clamp-2">{s.caption}</p>}
              <p className="text-[11px] text-neutral-500 mt-2">{new Date(s.createdAt || '').toLocaleDateString()}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}
