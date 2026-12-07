import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietEmberPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [sharedCaption, setSharedCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ name: string; url: string; warn?: string }[]>([]);
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (list.length) {
      setFiles((prev) => [...prev, ...list]);
      setNotes((prev) => [...prev, ...list.map(() => '')]);
    }
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length) {
      setFiles((prev) => [...prev, ...list]);
      setNotes((prev) => [...prev, ...list.map(() => '')]);
    }
  };

  const remove = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setNotes((prev) => prev.filter((_, i) => i !== idx));
  };

  const setNote = (idx: number, val: string) => {
    setNotes((prev) => prev.map((n, i) => (i === idx ? val : n)));
  };

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setResults([]);
    const outs: { name: string; url: string; warn?: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || sharedCaption;
      const res = await publishLocalFile(file, {
        caption: note || undefined,
        cardTitle: sharedTitle || file.name,
        color: '#FF9F0A',
        meta: { ember: true, index: i },
      });
      if (res.ok && res.id) {
        const urls = shareUrls(res.id);
        outs.push({ name: file.name, url: urls.embed, warn: res.warn || undefined });
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) {
      try { await navigator.clipboard.writeText(outs.map(o => o.url).join('\n')); } catch {}
    }
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center"
        >
          <p className="text-[#FF9F0A] text-sm tracking-wide mb-2">quiet ember</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Kindle a quiet ember.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
            Drop local files into a warm sequential ember. Each settles with soft springs and a quiet note. Shared title and caption. Soft size warnings only. Every link ships with a polished Discord embed.
          </p>

          <div
            className={`mb-6 rounded-3xl border-2 border-dashed p-12 text-center transition ${dragging ? 'border-[#FF9F0A] bg-white/5' : 'border-white/10'}`}
          >
            <p className="text-sm text-neutral-300 mb-4">Drag files here or</p>
            <label className="inline-block px-6 py-2.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium cursor-pointer">
              choose files
              <input type="file" multiple className="hidden" onChange={onChange} />
            </label>
          </div>

          <div className="space-y-3 mb-6">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.03 }}
                  className="glass rounded-2xl p-4 text-left relative flex items-start gap-3"
                >
                  <div className="w-2 h-2 mt-2 rounded-full bg-[#FF9F0A] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500 mb-2">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                    <input
                      value={notes[i] || ''}
                      onChange={(e) => setNote(i, e.target.value)}
                      placeholder="quiet note for this ember"
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FF9F0A]/40"
                    />
                  </div>
                  <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white shrink-0">×</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Optional shared title"
            className="w-full mb-3 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9F0A]/40"
          />
          <input
            value={sharedCaption}
            onChange={(e) => setSharedCaption(e.target.value)}
            placeholder="Optional shared caption (fallback note)"
            className="w-full mb-6 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9F0A]/40"
          />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy || !files.length}
            onClick={publish}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'kindling ember…' : 'publish ember'}
          </motion.button>

          {results.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 space-y-3 text-left">
              <p className="text-xs text-neutral-400">share links (copied)</p>
              {results.map((r, i) => (
                <div key={i} className="glass rounded-2xl p-4">
                  <p className="text-xs text-neutral-400 mb-1">{r.name}</p>
                  <p className="text-sm text-white break-all">{r.url}</p>
                  {r.warn && <p className="text-xs text-amber-300/80 mt-1">{r.warn}</p>}
                </div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
