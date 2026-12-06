import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function LumenQuillPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const [warning, setWarning] = useState('');

  const publish = async () => {
    if (!body.trim()) return;
    setBusy(true);
    setLink('');
    try {
      const text = body;
      const blob = new Blob([text], { type: 'text/plain' });
      const file = new File([blob], `${(title || 'note').replace(/[^a-z0-9._-]/gi, '_')}.txt`, { type: 'text/plain' });
      const total = file.size;
      setWarning(total > 5 * 1024 * 1024 ? 'Long note. Sending may feel slow — never refused.' : '');
      const res = await publishLocalFile(file, {
        caption: title || 'Quiet note',
        author: 'lumenquill',
        cardTitle: title || 'Lumen Quill',
        color: '#0A84FF',
      });
      if (res.ok && res.id) {
        const u = shareUrls(res.id);
        setLink(u.embed);
        try { await navigator.clipboard.writeText(u.embed); } catch {}
      } else {
        setWarning(res.error || 'could not seal');
      }
    } catch (e: any) {
      setWarning(e?.message || 'issue');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <p className="text-[#0a84ff] text-sm font-medium mb-3 tracking-wide">lumen quill</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">write, then share.</h1>
          <p className="text-neutral-400 text-lg mb-8">Compose a quiet note. It seals as a polished .txt file with Discord embeds. Soft size warnings only. Different from the pure file vault.</p>
        </motion.div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="title (optional)"
          className="w-full mb-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0a84ff]/50"
        />

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="write your note here..."
          rows={12}
          className="w-full mb-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0a84ff]/50 resize-y"
        />

        {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}

        <div className="flex justify-center mb-8">
          <button onClick={publish} disabled={!body.trim() || busy} className="px-6 py-3 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition">
            {busy ? 'sealing…' : 'seal & share'}
          </button>
        </div>

        <AnimatePresence>
          {link && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-4">
              <p className="text-sm text-white mb-1">share link (copied)</p>
              <code className="text-xs text-[#0a84ff] break-all">{link}</code>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
