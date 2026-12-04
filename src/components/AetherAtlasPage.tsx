import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function AetherAtlasPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(20).then(setShares).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 12));
  }, []);

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { atlas: true },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: file.name, warn: res.warn });
      } else {
        setError(res.error || `could not place ${file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) listPublicShares(20).then(setShares).catch(() => {});
  };

  const hasLarge = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">aether atlas</p>
          <h1 className="text-6xl font-semibold tracking-tight text-white mt-2 leading-none">Living constellation.</h1>
          <p className="text-neutral-400 mt-4 text-sm max-w-lg mx-auto">Recent shares float as stars in a quiet atlas. Drop new files into the center. Soft size warnings only. Every link ships with a polished Discord embed. Apple-style springs on frosted glass.</p>
        </div>

        <div className="relative glass rounded-[3rem] min-h-[480px] overflow-hidden border border-white/10">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`absolute inset-0 flex items-center justify-center transition-all ${dragging ? 'bg-[#0A84FF]/10' : ''}`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && setFiles((prev) => [...prev, ...Array.from(e.target.files!)].slice(0, 12))}
            />
            <div className="text-center z-10">
              <p className="text-neutral-100 text-lg">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready to place` : 'Drop files into the atlas'}</p>
              {files.length > 0 && <p className="text-xs text-neutral-500 mt-2">{files.map(f => f.name).slice(0, 3).join(', ')}{files.length > 3 ? '…' : ''}</p>}
            </div>
          </div>

          {shares.slice(0, 12).map((s, i) => {
            const angle = (i / Math.max(shares.length, 1)) * Math.PI * 2;
            const radius = 160 + (i % 3) * 30;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius * 0.7;
            return (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, x, y }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 80, damping: 14 }}
                whileHover={{ scale: 1.15, zIndex: 20 }}
                onClick={(e) => { e.stopPropagation(); navigate('share', s.id); }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 glass rounded-2xl px-4 py-3 text-left max-w-[140px] shadow-lg"
                style={{ borderColor: s.color || accent }}
              >
                <p className="text-xs text-white truncate">{s.name}</p>
                <p className="text-[10px] text-neutral-500 truncate mt-0.5">{s.caption || 'atlas star'}</p>
              </motion.button>
            );
          })}
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Large files detected — the placement may feel slow. No hard limits applied.
          </motion.p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Atlas caption for Discord cards"
            className="glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3 glass rounded-2xl px-5 py-4">
            <span className="text-xs text-neutral-500">Accent</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={publish}
          className="max-w-md mx-auto block w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 shadow-lg shadow-[#0A84FF]/20"
        >
          {busy ? 'Placing stars…' : 'Place in the atlas'}
        </motion.button>

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        {results.length > 0 && (
          <div className="max-w-md mx-auto space-y-3">
            <p className="text-xs text-neutral-500 text-center tracking-wider">New atlas stars</p>
            {results.map((r) => (
              <div key={r.id} className="glass rounded-2xl p-4 space-y-2">
                <p className="text-xs text-neutral-400">{r.name}</p>
                <p className="text-sm text-white break-all font-mono">{r.embed}</p>
                {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                <div className="flex gap-2">
                  <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                  <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
