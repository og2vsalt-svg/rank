import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

interface CascadeItem {
  file: File;
  note: string;
  id: string;
}

export default function WhisperCascadePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<CascadeItem[]>([]);
  const [sharedCaption, setSharedCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next: CascadeItem[] = Array.from(list).map((file) => ({
      file,
      note: '',
      id: Math.random().toString(36).slice(2),
    }));
    setItems((prev) => [...prev, ...next]);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const remove = (id: string) => setItems((prev) => prev.filter((it) => it.id !== id));

  const publishAll = async () => {
    if (!items.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const it of items) {
      const caption = [sharedCaption, it.note].filter(Boolean).join(' · ');
      const res = await publishLocalFile(it.file, {
        caption: caption || undefined,
        color: accent,
        meta: { cascade: true, source: 'whisper-cascade' },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: it.file.name, warn: res.warn });
      } else {
        setError(res.error || `failed on ${it.file.name}`);
        setBusy(false);
        return;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-24 max-w-2xl mx-auto mesh">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">whisper cascade</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1 leading-none">
            Files settle in quiet steps.
          </h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">
            Drop several local files. Each carries its own whisper note. They cascade into polished shares. Soft size warnings only. Every link ships with a Discord embed.
          </p>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2rem] p-12 text-center border-2 border-dashed border-white/12 cursor-pointer hover:border-[#0A84FF]/40 transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
          <p className="text-neutral-300 text-sm">Drop files or click to add to the cascade</p>
          <p className="text-xs text-neutral-500 mt-1">No hard limits — large drops may feel slow</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={sharedCaption}
            onChange={(e) => setSharedCaption(e.target.value)}
            placeholder="Shared caption (optional)"
            className="flex-1 glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <input
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            title="Accent for the embeds"
          />
        </div>

        <AnimatePresence>
          {items.map((it, i) => (
            <motion.div
              key={it.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 180, damping: 20 }}
              className="glass rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-white truncate flex-1">{it.file.name}</p>
                <span className="text-xs text-neutral-500 ml-2">{(it.file.size / 1024 / 1024).toFixed(1)} MB</span>
                <button onClick={() => remove(it.id)} className="ml-3 text-xs text-neutral-500 hover:text-red-400">remove</button>
              </div>
              <input
                value={it.note}
                onChange={(e) => updateNote(it.id, e.target.value)}
                placeholder="Quiet note for this step…"
                className="w-full bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none placeholder:text-neutral-600"
              />
              {it.file.size > 40 * 1024 * 1024 && (
                <p className="text-amber-400/80 text-[11px]">Large file — may feel slow while uploading. No hard limit.</p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {items.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy}
            onClick={publishAll}
            className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
          >
            {busy ? 'Cascading…' : `Publish ${items.length} share${items.length > 1 ? 's' : ''}`}
          </motion.button>
        )}

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4"
            >
              <p className="text-xs text-neutral-500 uppercase tracking-wide">Cascade complete — Discord embeds ready</p>
              {results.map((r) => (
                <div key={r.id} className="space-y-1 border-b border-white/5 last:border-0 pb-3 last:pb-0">
                  <p className="text-sm text-white">{r.name}</p>
                  <p className="text-xs text-[#0A84FF] break-all">{r.embed}</p>
                  {r.warn && <p className="text-[11px] text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => navigator.clipboard.writeText(r.embed)}
                      className="px-3 py-1.5 glass rounded-full text-xs"
                    >Copy</button>
                    <button
                      onClick={() => navigate('share', r.id)}
                      className="px-3 py-1.5 bg-white/10 rounded-full text-xs"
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
