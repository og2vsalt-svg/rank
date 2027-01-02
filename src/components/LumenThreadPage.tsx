import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenThreadPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [thread, setThread] = useState<{ id: string; name: string; embed: string; note?: string; warn?: string | null }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setCurrentFile(file);
      setError(null);
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCurrentFile(file);
      setError(null);
    }
  };

  const addToThread = async () => {
    if (!currentFile && !note.trim()) return;
    setUploading(true);
    setError(null);
    let res;
    if (currentFile) {
      res = await publishLocalFile(currentFile, {
        caption: note || undefined,
        color: accent,
        cardTitle: currentFile.name,
        meta: { thread: true, position: thread.length },
      });
    } else {
      // Note-only: create a tiny text file
      const blob = new Blob([note], { type: 'text/plain' });
      const file = new File([blob], 'note.txt', { type: 'text/plain' });
      res = await publishLocalFile(file, {
        caption: note,
        color: accent,
        cardTitle: 'Quiet note',
        meta: { thread: true, noteOnly: true, position: thread.length },
      });
    }
    if (res.ok && res.id && res.embed) {
      setThread(prev => [...prev, {
        id: res.id!,
        name: currentFile?.name || 'Quiet note',
        embed: res.embed!,
        note: note || undefined,
        warn: res.warn,
      }]);
      setCurrentFile(null);
      setNote('');
    } else {
      setError(res.error || 'could not add to thread');
    }
    setUploading(false);
  };

  const large = currentFile && currentFile.size > 40 * 1024 * 1024;
  const warn = large ? 'large piece. the browser may feel slow while it sends. no hard cap.' : null;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#BF5AF2] tracking-wide mb-2">Quiet thread</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Build a living thread of files and notes.</h1>
          <p className="text-neutral-400 mt-2">Each addition settles with soft Apple spring motion. Uploads to the public database. Soft size notes only. Polished Discord embeds on every link.</p>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            animate={{ scale: dragging ? 1.015 : 1, borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="glass rounded-[32px] p-8 text-center border-2 border-dashed border-white/10 cursor-pointer"
          >
            <input type="file" onChange={onSelect} className="hidden" id="thread-file" />
            <label htmlFor="thread-file" className="block cursor-pointer">
              <p className="text-white font-medium">{currentFile ? currentFile.name : 'Optional file (or just a note below)'}</p>
            </label>
          </motion.div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note for this piece of the thread"
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#BF5AF2]/40 resize-none"
          />

          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-8 h-8 rounded-full border-0 cursor-pointer"
            />
          </div>

          <AnimatePresence>
            {warn && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-xs text-amber-400/80 text-center"
              >
                {warn}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            onClick={addToThread}
            disabled={(!currentFile && !note.trim()) || uploading}
            className="w-full rounded-2xl py-3.5 bg-[#BF5AF2] text-white font-medium disabled:opacity-40 transition"
          >
            {uploading ? 'adding to thread…' : 'Add to thread'}
          </button>

          {error && <p className="text-sm text-red-400 text-center">{error}</p>}
        </div>

        <AnimatePresence>
          {thread.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 space-y-4"
            >
              <p className="text-sm text-neutral-400 text-center">Thread so far</p>
              {thread.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 140, damping: 18 }}
                  className="glass rounded-2xl p-5 border border-white/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{item.name}</p>
                      {item.note && <p className="text-sm text-neutral-400 mt-1">{item.note}</p>}
                      <code className="block text-xs text-[#BF5AF2] break-all mt-2">{item.embed}</code>
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(item.embed)}
                      className="shrink-0 px-3 py-1 glass rounded-full text-xs"
                    >
                      Copy
                    </button>
                  </div>
                  {item.warn && <p className="text-xs text-amber-400/70 mt-2">{item.warn}</p>}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
