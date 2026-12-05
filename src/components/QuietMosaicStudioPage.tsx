import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietMosaicStudioPage() {
  const { navigate } = useRouter();
  const [tiles, setTiles] = useState<{ file: File; note: string; accent: string; id: string }[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    setTiles((prev) => [
      ...prev,
      ...dropped.map((f) => ({
        file: f,
        note: '',
        accent: '#0A84FF',
        id: Math.random().toString(36).slice(2),
      })),
    ].slice(0, 12));
  }, []);

  const publish = async () => {
    if (!tiles.length) return;
    setBusy(true);
    setError('');
    const outs: typeof results = [];
    for (const tile of tiles) {
      const res = await publishLocalFile(tile.file, {
        caption: tile.note || sharedTitle || undefined,
        color: tile.accent,
        cardTitle: tile.file.name,
        meta: { mosaic: true, sharedTitle },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: tile.file.name });
      } else {
        setError(res.error || 'publish failed');
        break;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  const hasLarge = tiles.some((t) => t.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet mosaic studio</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1">Living mosaic of shares.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-lg mx-auto">Drop local files into a quiet mosaic. Give each tile its own note and accent. Soft size warnings only. Every tile becomes a polished Discord embed link. Apple-style springs on frosted glass.</p>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2.5rem] p-16 text-center border-2 border-dashed border-white/15 hover:border-white/30 cursor-pointer"
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => {
            const next = Array.from(e.target.files || []);
            setTiles((prev) => [...prev, ...next.map((f) => ({ file: f, note: '', accent: '#0A84FF', id: Math.random().toString(36).slice(2) }))].slice(0, 12));
          }} />
          <p className="text-neutral-200">{tiles.length ? `${tiles.length} tiles` : 'Drop files to compose the mosaic'}</p>
        </div>

        {hasLarge && <p className="text-amber-400/90 text-xs text-center">Large tiles may upload slowly. No hard caps.</p>}

        <input
          value={sharedTitle}
          onChange={(e) => setSharedTitle(e.target.value)}
          placeholder="Optional shared title for the mosaic"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none"
        />

        {tiles.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tiles.map((tile) => (
              <motion.div key={tile.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-3xl p-4 space-y-3">
                <p className="text-sm text-white truncate">{tile.file.name}</p>
                <input
                  value={tile.note}
                  onChange={(e) => setTiles((prev) => prev.map((t) => t.id === tile.id ? { ...t, note: e.target.value } : t))}
                  placeholder="Quiet note"
                  className="w-full bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
                <div className="flex items-center gap-2">
                  <input type="color" value={tile.accent} onChange={(e) => setTiles((prev) => prev.map((t) => t.id === tile.id ? { ...t, accent: e.target.value } : t))} className="w-6 h-6 rounded-full border-0" />
                  <span className="text-xs text-neutral-500">tile accent</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!tiles.length || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Publishing mosaic…' : 'Publish mosaic shares'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all mt-1">{r.embed}</p>
                  <button onClick={() => navigator.clipboard.writeText(r.embed)} className="mt-2 py-1.5 px-4 glass rounded-full text-xs">Copy link</button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
