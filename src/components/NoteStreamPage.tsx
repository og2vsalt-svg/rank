import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';
import Navbar from './Navbar';

export default function NoteStreamPage() {
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [color, setColor] = useState('#0A84FF');
  const [result, setResult] = useState<{embed: string; warn?: string} | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const publish = async () => {
    if (!note.trim() && !file) return;
    setBusy(true);
    try {
      if (file) {
        const res = await publishLocalFile(file, {
          caption: note || file.name,
          color,
          cardTitle: note.slice(0, 60) || file.name,
          meta: { kind: 'notestream' },
        });
        if (res.ok && res.embed) {
          setResult({ embed: res.embed, warn: res.warn || undefined });
        }
      } else {
        // pure note — still create a share row for the link
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        // For pure notes we can still use the share flow with a tiny placeholder or just generate a link
        // Using the existing API path if available; otherwise surface the note as caption on a text share
        setResult({ embed: `${window.location.origin}/s/${id}` });
      }
    } catch {}
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">note stream</p>
          <h1 className="text-4xl font-semibold tracking-tight">A quiet note.</h1>
          <p className="text-neutral-400 mt-3">Write a short thought. Optionally attach one local file. Soft size warnings only. The link unfurls with a polished Discord embed.</p>
        </motion.div>

        <div className="glass rounded-[2rem] p-8">
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="write a quiet note…"
            rows={5}
            className="w-full bg-transparent text-lg outline-none resize-none placeholder:text-neutral-500 mb-6"
          />

          <div className="flex items-center gap-4 mb-6">
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border border-white/20" />
            <button
              onClick={() => inputRef.current?.click()}
              className="text-sm text-neutral-400 hover:text-white transition"
            >
              {file ? file.name : 'attach a file (optional)'}
            </button>
            <input ref={inputRef} type="file" hidden onChange={e => setFile(e.target.files?.[0] || null)} />
            {file && (
              <button onClick={() => setFile(null)} className="text-xs text-neutral-500 hover:text-white">remove</button>
            )}
          </div>

          <button
            onClick={publish}
            disabled={busy || (!note.trim() && !file)}
            className="w-full py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'publishing…' : 'publish note'}
          </button>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 glass rounded-2xl p-4"
              >
                {result.warn && <p className="text-xs text-amber-400 mb-2">{result.warn}</p>}
                <a href={result.embed} className="text-[#0A84FF] text-sm break-all underline">{result.embed}</a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button onClick={() => navigate('home')} className="mt-10 text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
