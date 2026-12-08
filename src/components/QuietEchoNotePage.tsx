import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietEchoNotePage() {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ embed?: string; warn?: string | null } | null>(null);

  async function publish() {
    if (!note.trim() && !file) {
      setErr('add a note or a file');
      return;
    }
    setBusy(true);
    setErr('');
    setResult(null);
    try {
      if (file) {
        const res = await publishLocalFile(file, {
          caption: note.trim() || undefined,
          cardTitle: title.trim() || file.name,
          color: accent,
          meta: { kind: 'echo-note' },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        setResult({ embed: res.embed, warn: res.warn || null });
      } else {
        // pure note: publish a tiny text file so it lives in the same share database
        const blob = new Blob([note], { type: 'text/plain' });
        const textFile = new File([blob], `${(title.trim() || 'note').replace(/[^a-z0-9._-]+/gi, '_')}.txt`, {
          type: 'text/plain',
        });
        const res = await publishLocalFile(textFile, {
          caption: note.trim(),
          cardTitle: title.trim() || 'quiet note',
          color: accent,
          meta: { kind: 'echo-note', pureText: true },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        setResult({ embed: res.embed, warn: res.warn || null });
      }
      setTitle('');
      setNote('');
      setFile(null);
    } catch (e: any) {
      setErr(e?.message || 'could not publish');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet echo note</p>
          <h1 className="text-4xl font-semibold mb-3 tracking-tight">a quiet note with optional file.</h1>
          <p className="text-neutral-400 text-sm mb-8 leading-relaxed">
            Write a short note. Optionally attach a local file. It uploads to the shared database and produces a polished Discord embed. Soft size warnings only — no hard limits. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <div className="glass rounded-3xl p-6 space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="optional title"
              className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition"
            />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="write the note…"
              rows={5}
              className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition resize-none"
            />
            <div className="flex items-center gap-4">
              <label className="text-sm text-neutral-300 cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                {file ? file.name : 'optional local file'}
              </label>
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-xs text-neutral-500">accent</span>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-9 h-8 rounded-lg bg-transparent border-0"
                />
              </div>
            </div>
            <button
              onClick={publish}
              disabled={busy}
              className="rounded-full bg-white text-black px-6 py-2.5 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
            >
              {busy ? 'settling…' : 'publish the note'}
            </button>
            {err && <p className="text-red-400 text-sm">{err}</p>}
            {result?.warn && <p className="text-amber-300 text-sm">large file. may feel slow. no hard limit.</p>}
            {result?.embed && (
              <p className="text-sm text-neutral-300 break-all">
                share link{' '}
                <a href={result.embed} className="text-[#64d2ff] underline" target="_blank" rel="noreferrer">
                  {result.embed}
                </a>
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
