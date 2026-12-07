import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuillLetterPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [letter, setLetter] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [embed, setEmbed] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const publish = async () => {
    if (!letter.trim() && !file) return;
    setBusy(true);
    // If no file, publish a text note as a small file or just meta; for simplicity attach optional file or create a note file
    const noteFile = file || new File([letter || 'quiet letter'], 'letter.txt', { type: 'text/plain' });
    const res = await publishLocalFile(noteFile, {
      caption: letter.slice(0, 280) || 'quill letter',
      color: accent,
      cardTitle: file ? file.name : 'Quiet Letter',
      meta: { kind: 'quill-letter', fullText: letter }
    });
    setBusy(false);
    if (res.ok && res.embed) {
      setEmbed(res.embed);
      setWarn(res.warn || null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-28 px-6">
      <div className="max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-xs tracking-[0.2em] text-[#0A84FF] uppercase mb-2">quill</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Compose a letter.</h1>
          <p className="text-neutral-400 text-sm mt-3">Write quietly. Attach a file if you wish. Soft size notes only. Every share carries a polished Discord embed.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22, delay: 0.05 }}
          className="glass rounded-[2rem] p-8 border border-white/10"
        >
          <textarea
            value={letter}
            onChange={e => setLetter(e.target.value)}
            placeholder="Dear reader..."
            rows={6}
            className="w-full bg-transparent text-base leading-relaxed placeholder:text-neutral-600 focus:outline-none resize-none"
          />

          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => fileRef.current?.click()}
              className="text-sm text-neutral-400 hover:text-white transition"
            >
              {file ? file.name : 'attach a file'}
            </button>
            <input
              ref={fileRef}
              type="file"
              hidden
              onChange={e => setFile(e.target.files?.[0] || null)}
            />
            <input
              type="color"
              value={accent}
              onChange={e => setAccent(e.target.value)}
              className="w-7 h-7 rounded-full cursor-pointer border-0 bg-transparent"
              title="accent"
            />
          </div>

          {file && file.size > 40 * 1024 * 1024 && (
            <p className="text-amber-400 text-xs mt-3">large file — may feel slow while uploading. no hard limit.</p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || (!letter.trim() && !file)}
            className="mt-6 w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
          >
            {busy ? 'sealing…' : 'seal & share'}
          </motion.button>
        </motion.div>

        {embed && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 glass rounded-2xl p-5 text-sm"
          >
            {warn && <p className="text-amber-400 text-xs mb-2">{warn}</p>}
            <p className="text-neutral-400 text-xs mb-1">share link (Discord embed ready)</p>
            <a href={embed} className="text-[#0A84FF] break-all underline">{embed}</a>
          </motion.div>
        )}

        <button onClick={() => navigate('home')} className="mt-10 block mx-auto text-sm text-neutral-500 hover:text-white">
          ← home
        </button>
      </div>
    </div>
  );
}
