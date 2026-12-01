import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function HorizonThreadPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [threadTitle, setThreadTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null; pos: number }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files);
    if (list.length) setFiles((prev) => [...prev, ...list]);
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
  };

  const remove = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const spin = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const total = files.length;
    const title = threadTitle.trim() || 'horizon thread';
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const pos = i + 1;
      const caption = note.trim()
        ? `${title} · ${pos}/${total} — ${note.trim()}`
        : `${title} · ${pos}/${total}`;
      const res = await publishLocalFile(file, {
        caption,
        color: accent,
        cardTitle: `${title} (${pos}/${total})`,
        meta: { thread: true, position: pos, total, threadTitle: title, desk: 'horizonthread' },
      });
      if (res.ok && res.id && res.embed) {
        out.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn, pos });
      } else {
        setError(res.error || `failed on ${file.name}`);
        setBusy(false);
        return;
      }
    }
    setResults(out);
    setBusy(false);
  };

  const totalSize = files.reduce((n, f) => n + f.size, 0);
  const slow = totalSize > 40 * 1024 * 1024;

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 24 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">horizon thread</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1">Spin a sequence.</h1>
          <p className="text-neutral-400 mt-2 text-sm max-w-md mx-auto">
            Drop several local files. They become a numbered thread with a shared title. Soft size warnings only. Every link ships with a polished Discord embed.
          </p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2rem] p-12 text-center border-2 border-dashed cursor-pointer transition-colors ${dragging ? 'border-[#0A84FF] bg-white/8' : 'border-white/12'}`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} in the thread` : 'Drop files or click to choose'}</p>
          {files.length > 0 && <p className="text-xs text-neutral-500 mt-2">{(totalSize / 1024 / 1024).toFixed(1)} MB total</p>}
        </div>

        {slow && (
          <p className="text-amber-400/90 text-xs text-center">Large sequence — may feel slow while uploading. No hard limit.</p>
        )}

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, type: 'spring', stiffness: 140, damping: 20 }}
                  className="glass rounded-2xl px-4 py-3 flex items-center justify-between text-sm"
                >
                  <span className="truncate text-white"><span className="text-neutral-500 mr-2">{i + 1}.</span>{f.name}</span>
                  <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs ml-3">remove</button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-3">
          <input
            value={threadTitle}
            onChange={(e) => setThreadTitle(e.target.value)}
            placeholder="Thread title (appears on every card)"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional shared note"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-500">Accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
            <span className="text-xs text-neutral-400 font-mono">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={spin}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Spinning thread…' : 'Spin share links'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <p className="text-xs text-neutral-500 text-center">Threaded links (Discord embeds ready)</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-sm text-white truncate"><span className="text-neutral-500 mr-1">{r.pos}.</span>{r.name}</p>
                  <p className="text-xs text-neutral-400 break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => navigator.clipboard.writeText(r.embed)}
                      className="flex-1 py-2 glass rounded-full text-xs"
                    >Copy</button>
                    <button
                      onClick={() => navigate('share', r.id)}
                      className="flex-1 py-2 bg-white/10 rounded-full text-xs"
                    >Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
