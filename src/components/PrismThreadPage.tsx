import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function PrismThreadPage() {
  const { navigate } = useRouter();
  const [steps, setSteps] = useState<{title: string; body: string; file: File | null}[]>([{title: '', body: '', file: null}]);
  const [color, setColor] = useState('#0A84FF');
  const [results, setResults] = useState<{embed: string; warn?: string}[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const addStep = () => setSteps(prev => [...prev, {title: '', body: '', file: null}]);

  const updateStep = (i: number, patch: Partial<typeof steps[0]>) => {
    setSteps(prev => prev.map((s, idx) => idx === i ? {...s, ...patch} : s));
  };

  const onFile = (i: number, list: FileList | File[]) => {
    const arr = Array.from(list);
    if (arr[0]) updateStep(i, {file: arr[0]});
  };

  const publishThread = async () => {
    if (busy) return;
    setBusy(true);
    const out: typeof results = [];
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      if (!s.title.trim() && !s.body.trim() && !s.file) continue;
      try {
        const noteFile = s.file || new File([s.body || s.title || 'step'], (s.title || `step-${i+1}`) + '.txt', { type: 'text/plain' });
        const res = await publishLocalFile(noteFile, {
          caption: s.body || s.title,
          color,
          cardTitle: s.title || noteFile.name,
        });
        if (res.ok && res.embed) {
          out.push({ embed: res.embed, warn: res.warn || undefined });
        }
      } catch {}
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-20 px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">prism thread</p>
          <h1 className="text-5xl font-semibold tracking-tight">Weave a thread.</h1>
          <p className="text-neutral-400 mt-3 max-w-xl mx-auto">Sequence quiet notes and optional local files. Staggered Apple springs. Soft size warnings only. Each link ships with a polished Discord embed.</p>
        </motion.div>

        <div className="flex justify-center mb-8">
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
        </div>

        <div className="space-y-6 mb-8">
          <AnimatePresence>
            {steps.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 150, damping: 20, delay: i * 0.05 }}
                className="glass rounded-[1.75rem] p-6"
              >
                <input
                  value={s.title}
                  onChange={e => updateStep(i, {title: e.target.value})}
                  placeholder={`step ${i+1} title`}
                  className="w-full bg-transparent text-lg font-medium outline-none placeholder:text-neutral-600 mb-3"
                />
                <textarea
                  value={s.body}
                  onChange={e => updateStep(i, {body: e.target.value})}
                  placeholder="quiet body..."
                  rows={3}
                  className="w-full bg-white/5 rounded-xl px-3 py-2 text-sm outline-none border border-transparent focus:border-[#0A84FF]/40 resize-none mb-3"
                />
                <div
                  className="glass rounded-xl p-4 text-center border-2 border-dashed border-white/10 cursor-pointer text-sm"
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) onFile(i, e.dataTransfer.files); }}
                  onClick={() => inputRefs.current[i]?.click()}
                >
                  <input ref={el => inputRefs.current[i] = el} type="file" hidden onChange={e => e.target.files && onFile(i, e.target.files)} />
                  {s.file ? `${s.file.name} (${(s.file.size / 1024 / 1024).toFixed(1)} MB)` : 'optional file'}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex gap-3 mb-8">
          <button onClick={addStep} className="flex-1 py-3 glass rounded-full text-sm">add step</button>
          <button onClick={publishThread} disabled={busy || steps.every(s => !s.title.trim() && !s.body.trim() && !s.file)} className="flex-1 py-3 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-50">
            {busy ? 'weaving…' : 'publish thread'}
          </button>
        </div>

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((r, i) => (
              <motion.div
                key={r.embed}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-4"
              >
                {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                <a href={r.embed} className="text-[#0A84FF] text-sm break-all underline">{r.embed}</a>
              </motion.div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-12 text-sm text-neutral-500 hover:text-white block mx-auto">← home</button>
      </div>
    </div>
  );
}
