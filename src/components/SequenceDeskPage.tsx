import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Step = { file: File; note: string; id?: string; link?: string; warn?: string };

export default function SequenceDeskPage() {
  const { navigate } = useRouter();
  const [steps, setSteps] = useState<Step[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; link: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next: Step[] = Array.from(list).map((f) => ({ file: f, note: '' }));
    setSteps((s) => [...s, ...next]);
    setResults([]);
    setError('');
  }, []);

  const updateNote = (i: number, note: string) => {
    setSteps((s) => s.map((st, idx) => (idx === i ? { ...st, note } : st)));
  };

  const remove = (i: number) => setSteps((s) => s.filter((_, idx) => idx !== i));

  const publish = async () => {
    if (!steps.length || busy) return;
    setBusy(true);
    setError('');
    const out: { id: string; link: string; warn?: string }[] = [];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      const res = await publishLocalFile(st.file, {
        caption: st.note.trim() || `${sharedTitle || 'sequence'} · step ${i + 1}`,
        color: accent,
        cardTitle: st.file.name,
        meta: { desk: 'sequencedesk', step: i + 1, title: sharedTitle.trim() },
      });
      if (res.ok && res.id) {
        out.push({ id: res.id, link: shareUrls(res.id).embed, warn: res.warn || undefined });
      } else {
        setError(res.error || `failed on step ${i + 1}`);
        setBusy(false);
        return;
      }
    }
    setResults(out);
    setBusy(false);
    try {
      const all = out.map((r) => r.link).join('\n');
      await navigator.clipboard.writeText(all);
    } catch {}
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">sequence desk</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Numbered quiet steps.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">Drop local files into a living sequence. Each step gets its own note and polished Discord embed. Soft size warnings only. No hard limits.</p>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Optional shared title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
            <p className="text-neutral-300 text-sm">Drop files or click to add steps</p>
          </div>

          <div className="space-y-4 mb-6">
            {steps.map((st, i) => (
              <div key={i} className="glass rounded-2xl p-4 flex gap-4 items-start">
                <span className="text-[#0A84FF] text-sm font-medium mt-2 shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm truncate">{st.file.name}</p>
                  <p className="text-xs text-neutral-500">{(st.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={st.note}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="Optional note for this step"
                    className="mt-2 w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none"
                  />
                </div>
                <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white shrink-0">remove</button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Shared accent</span>
          </div>

          {steps.some((s) => s.file.size > 40 * 1024 * 1024) && (
            <p className="text-xs text-amber-300/80 mb-4">large files in the sequence — may feel slow. nothing is blocked.</p>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!steps.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'publishing sequence…' : 'publish all & copy links'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass rounded-2xl p-5 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready — all links copied</p>
                {results.map((r, i) => (
                  <div key={r.id}>
                    <p className="text-sm text-[#0A84FF] break-all">step {i + 1}: {r.link}</p>
                    {r.warn && <p className="text-xs text-amber-300/70">{r.warn}</p>}
                    <button onClick={() => navigate('share', r.id)} className="text-xs text-white underline">view</button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
