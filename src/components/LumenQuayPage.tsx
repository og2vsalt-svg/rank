import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenQuayPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; link: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    setFiles((prev) => [...prev, ...arr]);
    const newPreviews = arr.map((f) => (f.type.startsWith('image/') ? URL.createObjectURL(f) : null));
    setPreviews((prev) => [...prev, ...newPreviews]);
    setResults([]);
    setError('');
  }, []);

  const removeAt = (i: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev) => prev.filter((_, idx) => idx !== i));
  };

  const publishAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    const next: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: note.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'lumenquay', sharedNote: note.trim() || null },
      });
      if (res.ok && res.id) {
        next.push({
          id: res.id,
          name: file.name,
          link: shareUrls(res.id).embed,
          warn: res.warn || undefined,
        });
      } else {
        setError(res.error || `failed on ${file.name}`);
        setBusy(false);
        setResults(next);
        return;
      }
    }
    setBusy(false);
    setResults(next);
    if (next.length) {
      try {
        await navigator.clipboard.writeText(next.map((r) => r.link).join('\n'));
      } catch {}
    }
  };

  const totalSize = files.reduce((n, f) => n + f.size, 0);
  const large = totalSize > 40 * 1024 * 1024;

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
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">lumen quay</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Quiet multi-file arrivals.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">Drop several local files. Add one shared note. Every link ships with a polished Discord embed. Soft size warnings only.</p>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length === 1 ? '' : 's'} ready` : 'Drop files or click to choose'}</p>
          </div>

          {files.length > 0 && (
            <div className="space-y-2 mb-6 max-h-64 overflow-y-auto">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
                  {previews[i] && <img src={previews[i]!} alt="" className="w-10 h-10 object-cover rounded-xl" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                  <button onClick={() => removeAt(i)} className="text-xs text-neutral-500 hover:text-white">remove</button>
                </div>
              ))}
            </div>
          )}

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Shared note for every embed (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent</span>
          </div>

          {large && (
            <p className="text-xs text-amber-300/80 mb-4">large batch — uploading may feel slow. nothing is blocked.</p>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publishAll}
            disabled={!files.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'publishing…' : 'publish all & copy links'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready — links copied</p>
                {results.map((r) => (
                  <div key={r.id} className="glass rounded-2xl p-4">
                    <p className="text-sm text-white truncate mb-1">{r.name}</p>
                    <p className="text-xs text-[#0A84FF] break-all mb-2">{r.link}</p>
                    {r.warn && <p className="text-xs text-amber-300/70 mb-2">{r.warn}</p>}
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
