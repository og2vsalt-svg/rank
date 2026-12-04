import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

interface ThreadItem {
  id: string;
  file: File;
  note: string;
}

export default function QuietThreadPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<ThreadItem[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; note: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(5).then(setRecent).catch(() => {});
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).map((file) => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file,
      note: '',
    }));
    setItems((prev) => [...prev, ...next].slice(0, 16));
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) addFiles(dropped);
  }, [addFiles]);

  const move = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return next;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const remove = (id: string) => setItems((prev) => prev.filter((it) => it.id !== id));

  const publish = async () => {
    if (!items.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const item of items) {
      const res = await publishLocalFile(item.file, {
        caption: item.note.trim() || sharedTitle.trim() || undefined,
        color: accent,
        cardTitle: item.file.name,
        meta: { thread: true, sharedTitle: sharedTitle.trim() || null },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({
          id: res.id,
          embed: res.embed,
          name: item.file.name,
          note: item.note,
          warn: res.warn,
        });
      } else {
        setError(res.error || `could not publish ${item.file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) listPublicShares(5).then(setRecent).catch(() => {});
  };

  const hasLarge = items.some((it) => it.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet thread</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Living sequence.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop local files into a vertical thread. Attach a quiet note to each step. Soft size warnings only. Every resulting link ships with a polished Discord embed.</p>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2.5rem] p-12 text-center border-2 border-dashed border-white/15 hover:border-white/30 cursor-pointer transition-colors duration-300"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
          <p className="text-neutral-200 text-base">{items.length ? `${items.length} step${items.length > 1 ? 's' : ''} in the thread` : 'Drop files or click to begin the thread'}</p>
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Some files are large — uploading may feel slow. No hard limits.
          </motion.p>
        )}

        <AnimatePresence>
          {items.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                  className="glass rounded-3xl p-4 flex gap-4 items-start"
                >
                  <div className="flex flex-col items-center gap-1 pt-1">
                    <span className="text-xs text-neutral-500 font-medium">{index + 1}</span>
                    <div className="w-px h-8 bg-white/10" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-white truncate">{item.file.name}</p>
                      <span className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB</span>
                    </div>
                    <input
                      value={item.note}
                      onChange={(e) => updateNote(item.id, e.target.value)}
                      placeholder="Quiet note for this step"
                      className="w-full bg-white/5 rounded-2xl px-3 py-2 text-sm text-white outline-none placeholder:text-neutral-600"
                    />
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => move(index, -1)} disabled={index === 0} className="px-3 py-1 glass rounded-full disabled:opacity-30">Up</button>
                      <button onClick={() => move(index, 1)} disabled={index === items.length - 1} className="px-3 py-1 glass rounded-full disabled:opacity-30">Down</button>
                      <button onClick={() => remove(item.id)} className="px-3 py-1 text-neutral-500 hover:text-white">Remove</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Shared thread title (optional)"
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-8 h-8 rounded-full border-0 cursor-pointer"
            />
            <span className="text-xs text-neutral-400">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!items.length || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Weaving the thread…' : 'Publish sequence'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 text-center">Discord-ready sequence links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}{r.note ? ` — ${r.note}` : ''}</p>
                  <p className="text-sm text-white break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2">
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                    <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent quiet arrivals</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -2 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left"
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{s.caption || 'shared quietly'}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
