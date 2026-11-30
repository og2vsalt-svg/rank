import { useState } from 'react';
import { motion } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function WhisperPage() {
  const [text, setText] = useState('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    const blob = new Blob([text], { type: 'text/plain' });
    const file = new File([blob], 'whisper.txt', { type: 'text/plain' });
    const pub = await publishLocalFile(file, {
      caption: text.slice(0, 140),
      cardTitle: 'Whisper',
      color: '#AF52DE',
    });
    if (pub.ok && pub.id) {
      setLink(shareUrls(pub.id).embed);
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }} className="space-y-8">
        <div>
          <p className="text-[#AF52DE] text-sm tracking-wide mb-2">whisper desk</p>
          <h1 className="text-4xl font-semibold tracking-tight">Leave a quiet note.</h1>
          <p className="text-neutral-400 mt-3">Turns text into a shareable file link with a polished Discord embed. Soft only — no size caps.</p>
        </div>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="A short thought…"
          className="w-full glass rounded-3xl p-6 text-sm outline-none min-h-[160px] resize-none"
        />
        <button
          onClick={send}
          disabled={busy || !text.trim()}
          className="px-6 py-3 bg-[#AF52DE] text-white rounded-full text-sm font-medium disabled:opacity-50"
        >
          {busy ? 'sending…' : 'create whisper link'}
        </button>
        {link && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-2xl p-5">
            <p className="text-xs text-neutral-500 mb-2">share link (Discord embed ready)</p>
            <p className="text-sm break-all">{link}</p>
            <button onClick={() => navigator.clipboard.writeText(link)} className="mt-3 text-xs text-[#0A84FF]">copy</button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
