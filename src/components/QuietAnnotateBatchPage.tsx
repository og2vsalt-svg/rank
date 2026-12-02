import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function QuietAnnotateBatchPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState<{ file: File; note: string; accent: string }[]>([]);
  const [sharedCaption, setSharedCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) {
      setItems((prev) => [
        ...prev,
        ...dropped.map((file) => ({ file, note: '', accent: '#0A84FF' })),
      ].slice(0, 16));
    }
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setItems((prev) => [
      ...prev,
      ...next.map((file) => ({ file, note: '', accent: '#0A84FF' })),
    ].slice(0, 16));
  };

  const updateItem = (i: number, patch: Partial<{ note: string; accent: string }>) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };

  const removeItem = (i: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  };

  const publish = async () => {
    if (!items.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const item of items) {
      const caption = item.note.trim() || sharedCaption.trim() || undefined;
      const res = await publishLocalFile(item.file, {
        caption,
        color: item.accent,
        cardTitle: item.file.name,
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: item.file.name, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${item.file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) {
      listPublicShares(6).then(setRecent).catch(() => {});
    }
  };

  const hasLarge = items.some((it) => it.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet annotate batch</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Notes on every file.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop local files, attach a quiet note to each, choose accents. Soft size warnings only. Every resulting link ships with polished Discord embeds.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2.5rem] p-16 text-center border-2 border-dashed cursor-pointer transition-all duration-300 ${dragging ? 'border-[#0A84FF] bg-white/10 scale-[1.01]' : 'border-white/15 hover:border-white/30'}`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <p className="text-neutral-200 text-base">{items.length ? `${items.length} file${items.length > 1 ? 's' : ''} ready for notes` : 'Drop files or click to choose'}</p>
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Some files are large — uploading may feel slow. No hard limits.
          </motion.p>
        )}

        <input
          value={sharedCaption}
          onChange={(e) => setSharedCaption(e.target.value)}
          placeholder="Optional shared caption (used if a file has no note)"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        {items.length > 0 && (
          <div className="space-y-3">
            {items.map((it, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-white truncate flex-1">{it.file.name} · {(it.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <button onClick={() => removeItem(i)} className="text-xs text-neutral-500 hover:text-white ml-2">remove</button>
                </div>
                <input
                  value={it.note}
                  onChange={(e) => updateItem(i, { note: e.target.value })}
                  placeholder="Quiet note for this file"
                  className="w-full bg-white/5 rounded-xl px-3 py-2 text-sm text-white outline-none placeholder:text-neutral-600"
                />
                <div className="flex items-center gap-3">
                  <span className="text-xs text-neutral-500">Accent</span>
                  <input
                    type="color"
                    value={it.accent}
                    onChange={(e) => updateItem(i, { accent: e.target.value })}
                    className="w-7 h-7 rounded-full border-0 cursor-pointer"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!items.length || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Publishing with notes…' : 'Publish annotated shares'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <p className="text-xs text-neutral-500 text-center">Discord-ready annotated links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}</p>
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
