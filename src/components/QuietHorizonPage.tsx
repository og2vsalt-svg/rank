import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietHorizonPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; link: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, [results.length]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
    setResults([]);
    setError('');
  }, []);

  const remove = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const publishAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    const out: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: note.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'quiethorizon' },
      });
      if (res.ok && res.id) {
        out.push({
          id: res.id,
          name: file.name,
          link: shareUrls(res.id).embed,
          warn: res.warn || undefined,
        });
      } else {
        setError(res.error || `failed on ${file.name}`);
        break;
      }
    }
    setBusy(false);
    if (out.length) {
      setResults(out);
      setFiles([]);
      try { await navigator.clipboard.writeText(out.map((r) => r.link).join('\n')); } catch {}
    }
  };

  const big = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">quiet horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Files rise quietly.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-10">
            Drop local files. Add a soft note. Every share link ships with a polished Discord embed. Soft size warnings only — nothing is blocked.
          </p>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
            <p className="text-neutral-300 text-sm">Drop files or click to choose</p>
          </div>

          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-6 space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between bg-black/30 rounded-2xl px-4 py-3 text-sm">
                    <span className="text-white truncate max-w-[70%]">{f.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                      <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white">remove</button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note that appears on every embed"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0 bg-transparent" />
            <span className="text-xs text-neutral-500">Accent color</span>
          </div>

          {big && (
            <p className="text-xs text-amber-300/80 mb-4">one or more large files — the upload may feel slow. nothing is blocked.</p>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publishAll}
            disabled={!files.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'publishing…' : `publish ${files.length || ''} & copy links`}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass rounded-2xl p-5 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready — links copied</p>
                {results.map((r) => (
                  <div key={r.id}>
                    <p className="text-xs text-neutral-400 truncate">{r.name}</p>
                    <p className="text-sm text-[#0A84FF] break-all">{r.link}</p>
                    {r.warn && <p className="text-xs text-amber-300/70">{r.warn}</p>}
                  </div>
                ))}
                <button onClick={() => navigate('share')} className="text-xs text-white underline">view all shares</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {recent.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
            <p className="text-xs text-neutral-500 mb-3 px-2">recent public shares</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {recent.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left hover:bg-white/5 transition"
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{s.caption || 'shared'}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
