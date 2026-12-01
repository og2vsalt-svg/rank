import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLoomPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; link: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 24));
    setResults([]);
    setError('');
  }, []);

  const remove = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    const out: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: note.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'quietloom', sharedNote: note.trim() || null },
      });
      if (res.ok && res.id) {
        out.push({
          id: res.id,
          name: file.name,
          link: shareUrls(res.id).embed,
          warn: res.warn || undefined,
        });
      } else {
        setError(res.error || `could not publish ${file.name}`);
        break;
      }
    }
    setBusy(false);
    setResults(out);
    if (out.length && !error) {
      try { await navigator.clipboard.writeText(out.map((r) => r.link).join('\n')); } catch {}
    }
  };

  const totalSize = files.reduce((s, f) => s + f.size, 0);
  const large = totalSize > 80 * 1024 * 1024 || files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">quiet loom</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Weave a quiet set.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">Drop several local files. Share one note and accent across them. Each becomes a polished Discord embed link. Soft size warnings only. No hard limits.</p>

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
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click to choose'}</p>
          </div>

          <AnimatePresence>
            {files.length > 0 && (
              <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 mb-6 max-h-48 overflow-y-auto">
                {files.map((f, i) => (
                  <motion.li
                    key={f.name + i}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between text-sm bg-black/20 rounded-2xl px-4 py-2"
                  >
                    <span className="text-white truncate">{f.name}</span>
                    <span className="text-xs text-neutral-500 shrink-0 ml-2">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                    <button onClick={() => remove(i)} className="ml-3 text-xs text-neutral-500 hover:text-white">remove</button>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Shared note for every embed (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Shared accent</span>
          </div>

          {large && (
            <p className="text-xs text-amber-300/80 mb-4">large set — may feel slow while uploading. nothing is blocked.</p>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'weaving…' : 'publish all & copy links'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass rounded-2xl p-5 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready — links copied</p>
                {results.map((r) => (
                  <div key={r.id} className="text-sm">
                    <p className="text-white truncate">{r.name}</p>
                    <p className="text-[#0A84FF] break-all text-xs">{r.link}</p>
                    {r.warn && <p className="text-xs text-amber-300/70">{r.warn}</p>}
                    <button onClick={() => navigate('share', r.id)} className="text-xs text-white underline">view</button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
