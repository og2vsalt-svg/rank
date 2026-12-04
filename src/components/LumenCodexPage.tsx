import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function LumenCodexPage() {
  const { navigate } = useRouter();
  const [pages, setPages] = useState<{ file?: File; note: string; accent: string }[]>([{ note: '', accent: '#0A84FF' }]);
  const [sharedTitle, setSharedTitle] = useState('Quiet Codex');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const [current, setCurrent] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, []);

  const addPage = () => setPages((p) => [...p, { note: '', accent: '#0A84FF' }]);

  const updatePage = (i: number, patch: Partial<(typeof pages)[0]>) => {
    setPages((prev) => prev.map((pg, idx) => (idx === i ? { ...pg, ...patch } : pg)));
  };

  const onDrop = useCallback((e: React.DragEvent, i: number) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) updatePage(i, { file });
  }, []);

  const publish = async () => {
    const valid = pages.filter((p) => p.file || p.note.trim());
    if (!valid.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (let i = 0; i < valid.length; i++) {
      const p = valid[i];
      let file = p.file;
      if (!file && p.note.trim()) {
        const blob = new Blob([p.note], { type: 'text/plain' });
        file = new File([blob], `${sharedTitle || 'codex'}-page-${i + 1}.txt`, { type: 'text/plain' });
      }
      if (!file) continue;
      const res = await publishLocalFile(file, {
        caption: p.note.trim() || sharedTitle,
        color: p.accent,
        cardTitle: `${sharedTitle} · page ${i + 1}`,
        meta: { codex: sharedTitle, page: i + 1 },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: file.name, warn: res.warn });
      } else {
        setError(res.error || `could not seal page ${i + 1}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) listPublicShares(6).then(setRecent).catch(() => {});
  };

  const hasLarge = pages.some((p) => p.file && p.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen codex</p>
          <h1 className="text-6xl font-semibold tracking-tight text-white mt-2 leading-none">Living pages.</h1>
          <p className="text-neutral-400 mt-4 text-sm max-w-lg mx-auto">Drop files or write notes as pages of a quiet codex. Page-turn springs. Soft size warnings only. Every page becomes a polished Discord embed link. Apple-style springs on frosted glass.</p>
        </div>

        <input
          value={sharedTitle}
          onChange={(e) => setSharedTitle(e.target.value)}
          placeholder="Codex title"
          className="w-full glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600 text-center"
        />

        <div className="relative glass rounded-[2.5rem] p-8 min-h-[420px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 40, rotateY: -8 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              exit={{ opacity: 0, x: -40, rotateY: 8 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="space-y-6"
            >
              <p className="text-xs text-neutral-500">Page {current + 1} of {pages.length}</p>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDrop(e, current)}
                onClick={() => inputRef.current?.click()}
                className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center cursor-pointer"
              >
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && updatePage(current, { file: e.target.files[0] })}
                />
                <p className="text-neutral-200">
                  {pages[current].file ? pages[current].file!.name : 'Drop a file or click to choose'}
                </p>
                {pages[current].file && (
                  <p className="text-xs text-neutral-500 mt-2">{(pages[current].file!.size / 1024 / 1024).toFixed(1)} MB</p>
                )}
              </div>
              <textarea
                value={pages[current].note}
                onChange={(e) => updatePage(current, { note: e.target.value })}
                placeholder="Quiet note for this page (becomes .txt if no file)"
                className="w-full glass rounded-2xl px-5 py-4 text-sm text-white outline-none placeholder:text-neutral-600 min-h-[100px] resize-none"
              />
              <div className="flex items-center gap-4">
                <span className="text-xs text-neutral-500">Page accent</span>
                <input
                  type="color"
                  value={pages[current].accent}
                  onChange={(e) => updatePage(current, { accent: e.target.value })}
                  className="w-8 h-8 rounded-full border-0 cursor-pointer"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
            <button
              disabled={current === 0}
              onClick={() => setCurrent((c) => c - 1)}
              className="px-5 py-2 glass rounded-full text-xs disabled:opacity-30"
            >
              Previous
            </button>
            <button
              onClick={addPage}
              className="px-5 py-2 bg-white/10 rounded-full text-xs"
            >
              New page
            </button>
            <button
              disabled={current === pages.length - 1}
              onClick={() => setCurrent((c) => c + 1)}
              className="px-5 py-2 glass rounded-full text-xs disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Large pages detected — the seal may feel slow. No hard limits applied.
          </motion.p>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={busy}
          onClick={publish}
          className="w-full py-5 bg-[#0A84FF] text-white rounded-full text-base font-medium disabled:opacity-40 shadow-lg shadow-[#0A84FF]/20"
        >
          {busy ? 'Sealing the codex…' : 'Seal codex pages'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 text-center tracking-wider">Codex pages ready for Discord</p>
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
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent codex pages</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -3 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-xl p-3 text-left"
                >
                  <p className="text-xs text-white truncate">{s.name}</p>
                  <p className="text-[10px] text-neutral-500 mt-1">{s.caption || 'codex page'}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
