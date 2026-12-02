import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietComparePage() {
  const { navigate } = useRouter();
  const [left, setLeft] = useState<File | null>(null);
  const [right, setRight] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ side: string; id: string; embed: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const leftRef = useRef<HTMLInputElement>(null);
  const rightRef = useRef<HTMLInputElement>(null);

  const setSide = (side: 'left' | 'right', f: File) => {
    if (side === 'left') setLeft(f);
    else setRight(f);
  };

  const publishBoth = async () => {
    if (!left && !right) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const [side, file] of [['left', left], ['right', right]] as const) {
      if (!file) continue;
      const res = await publishLocalFile(file, {
        caption: `Compared on the quiet side`,
        color: '#0A84FF',
        cardTitle: file.name,
        meta: { desk: 'quietcompare', side },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ side, id: res.id, embed: res.embed, warn: res.warn });
      } else {
        setError(res.error || `failed ${side}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  const hasLarge = (left?.size || 0) > 40 * 1024 * 1024 || (right?.size || 0) > 40 * 1024 * 1024;

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet compare</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Two sides, one quiet space.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop two local files side by side. Inspect their sizes, then publish both as polished shares. Soft size warnings only. Discord embeds on every link.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(['left', 'right'] as const).map((side) => {
            const file = side === 'left' ? left : right;
            const ref = side === 'left' ? leftRef : rightRef;
            return (
              <div
                key={side}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files[0];
                  if (f) setSide(side, f);
                }}
                onClick={() => ref.current?.click()}
                className="glass rounded-[2rem] p-12 text-center border-2 border-dashed border-white/15 hover:border-white/30 cursor-pointer transition-all duration-300 min-h-[200px] flex flex-col items-center justify-center"
              >
                <input
                  ref={ref}
                  type="file"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && setSide(side, e.target.files[0])}
                />
                <p className="text-neutral-400 text-xs uppercase tracking-widest mb-2">{side}</p>
                <p className="text-neutral-200 text-sm">{file ? file.name : 'Drop or click'}</p>
                {file && <p className="text-xs text-neutral-500 mt-2">{(file.size / 1024 / 1024).toFixed(1)} MB</p>}
              </div>
            );
          })}
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            One or both files are large — may feel slow. No hard limits.
          </motion.p>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={(!left && !right) || busy}
          onClick={publishBoth}
          className="w-full max-w-md mx-auto block py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Publishing both…' : 'Publish both shares'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 max-w-md mx-auto">
              <p className="text-xs text-neutral-500 text-center">Discord-ready links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400 uppercase">{r.side}</p>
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
      </motion.div>
    </div>
  );
}
