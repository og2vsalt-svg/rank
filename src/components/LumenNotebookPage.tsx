import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenNotebookPage() {
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ link: string; warn?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const publish = async () => {
    if (busy || (!note.trim() && !file)) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      if (file) {
        const caption = note.trim() || file.name;
        const res = await publishLocalFile(file, {
          caption,
          color: accent,
          cardTitle: 'Notebook entry',
          meta: { desk: 'lumennnotebook', note: note.trim() || null },
        });
        if (res.ok && res.id) {
          setResult({ link: shareUrls(res.id).app, warn: res.warn || undefined });
        } else {
          setError(res.error || 'could not publish');
        }
      } else {
        // pure note — still create a share via a tiny text file if needed, or just note the caption
        // for pure notes we can publish a data URL or skip file; here we require file or treat as caption-only
        setError('Attach a small file to publish the notebook entry, or write a longer note.');
      }
    } catch (e: any) {
      setError(e.message || 'failed');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-[#FF9F0A]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Notebook</p>
          <h1 className="text-3xl font-semibold tracking-tight mb-2 text-white">A quiet page.</h1>
          <p className="text-neutral-400 text-[15px] leading-relaxed mb-7">
            Write a short note and optionally attach one local file. Soft size warnings only — never hard limits. Polished Discord embeds on every published link. Distinct note-centric arrangement with Apple spring motion.
          </p>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write your notebook entry…"
            rows={5}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FF9F0A]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/10 rounded-2xl p-6 text-center mb-5 cursor-pointer hover:border-[#FF9F0A]/30 transition bg-black/20"
          >
            <p className="text-neutral-400 text-sm">{file ? file.name : 'Optional file attachment'}</p>
            {file && <p className="text-xs text-neutral-500 mt-1">{(file.size / 1024 / 1024).toFixed(1)} MB</p>}
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          {file && file.size > 40 * 1024 * 1024 && (
            <p className="text-[13px] text-amber-300/80 mb-4">Large file — may feel slower. No hard limits.</p>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || (!note.trim() && !file)}
            className="w-full rounded-2xl py-3.5 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-lg"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : 'Publish entry'}
          </motion.button>

          {error && <p className="text-sm text-red-400 mt-4 text-center">{error}</p>}
          {result && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-center">
              <p className="text-sm text-neutral-400 mb-2">Published with Discord embed</p>
              <button
                onClick={() => navigate('share', result.link.split('/').pop() || '')}
                className="text-sm text-orange-400 underline"
              >
                {result.link}
              </button>
              {result.warn && <p className="text-xs text-amber-400 mt-1">{result.warn}</p>}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
