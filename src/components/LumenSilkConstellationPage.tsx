import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenSilkConstellationPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; url: string; name: string; note: string; warn?: string | null }[]>([]);
  const [warn, setWarn] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onSelect = useCallback((list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => {
      const combined = [...prev, ...next].slice(0, 9);
      setNotes((n) => {
        const extended = [...n];
        while (extended.length < combined.length) extended.push('');
        return extended.slice(0, combined.length);
      });
      const hasLarge = combined.some((f) => f.size > 40 * 1024 * 1024);
      setWarn(hasLarge ? 'Some files are large. Constellation may settle slowly. No hard limits.' : '');
      return combined;
    });
    setResults([]);
  }, []);

  const updateNote = (i: number, v: string) => {
    setNotes((prev) => {
      const copy = [...prev];
      copy[i] = v;
      return copy;
    });
  };

  const remove = (i: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setNotes((prev) => prev.filter((_, idx) => idx !== i));
  };

  const settle = async () => {
    if (!files.length) return;
    setBusy(true);
    setWarn('');
    const outs: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i]?.trim() || '';
      try {
        const res = await publishLocalFile(file, {
          caption: note || sharedTitle || 'silk constellation',
          color: accent,
          cardTitle: note ? note.slice(0, 80) : (sharedTitle || file.name),
        });
        if (res.ok && res.id) {
          const urls = shareUrls(res.id);
          outs.push({ id: res.id, url: urls.app, name: file.name, note, warn: res.warn });
        } else {
          setWarn(res.error || `failed on ${file.name}`);
          break;
        }
      } catch (e: any) {
        setWarn(e?.message || 'constellation failed');
        break;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#5AC8FA] text-sm font-medium tracking-wide mb-2">lumen silk constellation</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-3">Drop into a living silk constellation.</h1>
          <p className="text-neutral-400 text-sm max-w-md mx-auto leading-relaxed">
            Local files settle as stars connected by soft silk threads. Staggered Apple-style springs, quiet notes on each. Soft size warnings only. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 120, damping: 22 }}
          className="glass rounded-[36px] p-8 sm:p-10"
        >
          <label
            className="block cursor-pointer rounded-[28px] border border-dashed border-white/12 hover:border-[#5AC8FA]/40 p-10 text-center transition mb-6"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onSelect(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => onSelect(e.target.files)} />
            <p className="text-white font-medium">{files.length ? `${files.length} star${files.length > 1 ? 's' : ''} in constellation` : 'click or drop files'}</p>
            <p className="text-xs text-neutral-500 mt-2">up to 9 · no hard limits · only slowness warnings</p>
          </label>

          <div className="space-y-3 mb-6">
            <input
              value={sharedTitle}
              onChange={(e) => setSharedTitle(e.target.value)}
              placeholder="shared title for the constellation"
              className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-[#5AC8FA]/40"
            />
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-500">Accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
              <span className="text-xs text-neutral-400">{accent}</span>
            </div>
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.06 }}
                className="flex items-start gap-3 mb-3 p-4 rounded-2xl bg-white/5 border border-white/8 relative"
              >
                <div className="absolute -left-1 top-1/2 w-2 h-px bg-[#5AC8FA]/40" style={{ transform: 'translateY(-50%)' }} />
                <div className="flex-1">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-[11px] text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="quiet note for this star"
                    className="mt-2 w-full bg-transparent text-xs text-neutral-300 outline-none placeholder:text-neutral-600"
                  />
                </div>
                <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs">×</button>
              </motion.div>
            ))}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={!files.length || busy}
            onClick={settle}
            className="w-full py-3.5 rounded-full bg-white text-black text-sm font-medium disabled:opacity-40 transition"
          >
            {busy ? 'settling the constellation…' : 'settle the constellation'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-3"
              >
                <p className="text-xs text-neutral-400">constellation complete · Discord embeds ready</p>
                {results.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 16 }}
                    className="rounded-2xl bg-white/5 border border-white/10 p-4"
                  >
                    <p className="text-xs text-neutral-400 mb-1">{r.name}{r.note ? ` · ${r.note}` : ''}</p>
                    <p className="text-sm break-all text-neutral-200 mb-3">{r.url}</p>
                    {r.warn && <p className="text-xs text-amber-300/80 mb-2">{r.warn}</p>}
                    <div className="flex gap-2">
                      <button onClick={() => navigator.clipboard.writeText(r.url)} className="px-3 py-1.5 rounded-full glass text-xs">copy</button>
                      <button onClick={() => navigate('share', r.id)} className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-white text-xs">open</button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
