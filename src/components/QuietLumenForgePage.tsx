import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietLumenForgePage() {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ embed?: string; warn?: string | null; id?: string } | null>(null);
  const [err, setErr] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl('');
  }, [file]);

  async function publish() {
    if (!file) return;
    setBusy(true);
    setErr('');
    setResult(null);
    try {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || note.trim() || undefined,
        color: accent,
        cardTitle: title.trim() || file.name,
        meta: { note: note.trim() || null },
      });
      if (!res.ok) throw new Error(res.error || 'forge failed');
      setResult({ embed: res.embed, warn: res.warn || null, id: res.id });
    } catch (e: any) {
      setErr(e?.message || 'could not forge the share');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="grid md:grid-cols-2 gap-8"
        >
          <div>
            <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet lumen forge</p>
            <h1 className="text-4xl font-semibold mb-3 tracking-tight">forge a quiet share.</h1>
            <p className="text-neutral-400 text-sm mb-8 max-w-md leading-relaxed">
              Drop a local file. Craft a title, caption, and quiet note. Choose an accent. Watch a live Discord-style preview form. Soft size warnings only — never hard limits. Polished embeds on every link. Apple-style springs on frosted glass.
            </p>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files[0];
                if (f) setFile(f);
              }}
              className="glass rounded-3xl p-6 mb-6 border-dashed border-white/20"
            >
              <label className="block cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setFile(f);
                  }}
                />
                <p className="text-sm text-neutral-300 mb-4">drop a file or click to choose</p>
                {file && (
                  <p className="text-xs text-neutral-400 mb-4 truncate">{file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB</p>
                )}
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="card title (optional)"
                  className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3"
                />
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="short caption"
                  className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3"
                />
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="quiet note (appears in the embed)"
                  rows={3}
                  className="w-full rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/60 transition mb-3 resize-none"
                />
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs text-neutral-500">accent</span>
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-8 rounded-lg bg-transparent border-0" />
                </div>
                <button
                  onClick={publish}
                  disabled={!file || busy}
                  className="rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium disabled:opacity-50 active:scale-[0.98] transition"
                >
                  {busy ? 'forging…' : 'forge share'}
                </button>
              </label>
              {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
              {result?.warn && <p className="text-amber-300 text-sm mt-3">large file. may feel slow while it settles. no hard limit.</p>}
              {result?.embed && (
                <p className="text-sm text-neutral-300 mt-3 break-all">
                  share link <a href={result.embed} className="text-[#64d2ff] underline" target="_blank" rel="noreferrer">{result.embed}</a>
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs text-neutral-500 mb-3 tracking-wide uppercase">live embed preview</p>
            <motion.div
              layout
              className="glass rounded-3xl p-6 overflow-hidden"
              style={{ borderColor: accent + '40' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl" style={{ background: accent }} />
                <div>
                  <p className="text-sm font-medium">{title || file?.name || 'untitled share'}</p>
                  <p className="text-xs text-neutral-500">rankvault</p>
                </div>
              </div>
              {previewUrl && file?.type.startsWith('image/') && (
                <img src={previewUrl} alt="" className="w-full rounded-2xl mb-4 max-h-48 object-cover" />
              )}
              <p className="text-sm text-neutral-300 mb-2">{caption || 'a quiet share'}</p>
              <p className="text-xs text-neutral-500 leading-relaxed">{note || 'crafted in the lumen forge. soft springs. polished embeds.'}</p>
              <div className="mt-4 pt-4 border-t border-white/10 text-[10px] text-neutral-600">
                discord embed · every link ships with this
              </div>
            </motion.div>
            <p className="text-xs text-neutral-600 mt-4 leading-relaxed">
              The preview approximates the Discord/OG embed. Actual embeds are generated server-side for every share link.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
