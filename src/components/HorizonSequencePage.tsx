import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import Navbar from './Navbar';

export default function HorizonSequencePage() {
  const { navigate } = useRouter();
  const [steps, setSteps] = useState<{ file?: File; note: string; accent: string }[]>([
    { note: '', accent: '#0A84FF' },
  ]);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const fileInputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, []);

  const addStep = () => setSteps((s) => [...s, { note: '', accent: '#0A84FF' }]);

  const update = (i: number, patch: Partial<(typeof steps)[0]>) => {
    setSteps((s) => s.map((st, idx) => (idx === i ? { ...st, ...patch } : st)));
  };

  const onFile = (i: number, files: FileList | null) => {
    const f = files?.[0];
    if (f) update(i, { file: f });
  };

  const publish = async () => {
    const valid = steps.filter((s) => s.file || s.note.trim());
    if (!valid.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const seqId = Date.now().toString(36);
    const outs: typeof results = [];

    for (let i = 0; i < valid.length; i++) {
      const st = valid[i];
      if (st.file) {
        const res = await publishLocalFile(st.file, {
          caption: st.note.trim() || title || undefined,
          color: st.accent,
          cardTitle: st.file.name,
          meta: { sequence: seqId, step: i + 1, total: valid.length, desk: 'horizonsequence' },
        });
        if (res.ok && res.id && res.embed) {
          outs.push({ id: res.id, embed: res.embed, name: st.file.name, warn: res.warn });
        } else {
          setError(res.error || `failed on ${st.file.name}`);
          break;
        }
      } else if (st.note.trim()) {
        const blob = new Blob([st.note], { type: 'text/plain' });
        const file = new File([blob], `horizon-note-${i + 1}.txt`, { type: 'text/plain' });
        const res = await publishLocalFile(file, {
          caption: title || undefined,
          color: st.accent,
          cardTitle: `Horizon note ${i + 1}`,
          meta: { sequence: seqId, step: i + 1, total: valid.length, note: true, desk: 'horizonsequence' },
        });
        if (res.ok && res.id && res.embed) {
          outs.push({ id: res.id, embed: res.embed, name: `Note ${i + 1}`, warn: res.warn });
        } else {
          setError(res.error || 'note publish failed');
          break;
        }
      }
    }

    setResults(outs);
    setBusy(false);
    if (outs.length) listPublicShares(6).then(setRecent).catch(() => {});
  };

  const large = steps.some((s) => s.file && s.file.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="space-y-8"
        >
          <div className="text-center">
            <p className="text-xs tracking-widest text-[#0A84FF] uppercase">horizon sequence</p>
            <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Steps along the line.</h1>
            <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto leading-relaxed">
              Build a quiet numbered sequence of local files and short notes. Soft size warnings only. Every resulting link ships with polished Discord embeds.
            </p>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared horizon title (optional)"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />

          <div className="space-y-4">
            {steps.map((st, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                className="glass rounded-3xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-neutral-500">Step {i + 1}</p>
                  <input
                    type="color"
                    value={st.accent}
                    onChange={(e) => update(i, { accent: e.target.value })}
                    className="w-7 h-7 rounded-full border-0 cursor-pointer"
                    title="Accent"
                  />
                </div>
                <div
                  onClick={() => fileInputs.current[i]?.click()}
                  className="border border-dashed border-white/15 rounded-2xl p-6 text-center cursor-pointer hover:border-white/30 transition"
                >
                  <input
                    ref={(el) => (fileInputs.current[i] = el)}
                    type="file"
                    className="hidden"
                    onChange={(e) => onFile(i, e.target.files)}
                  />
                  <p className="text-sm text-neutral-300">{st.file ? st.file.name : 'Click to choose a file'}</p>
                  {st.file && <p className="text-xs text-neutral-500 mt-1">{(st.file.size / 1024 / 1024).toFixed(1)} MB</p>}
                </div>
                <textarea
                  value={st.note}
                  onChange={(e) => update(i, { note: e.target.value })}
                  placeholder="Optional note for this step"
                  className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600 min-h-[56px] resize-none"
                />
              </motion.div>
            ))}
          </div>

          <button
            onClick={addStep}
            className="w-full py-3 glass rounded-full text-sm text-neutral-300 hover:text-white transition"
          >
            Add another step
          </button>

          {large && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
              Large files present — upload may feel slow. No hard limits.
            </motion.p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy || !steps.some((s) => s.file || s.note.trim())}
            onClick={publish}
            className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
          >
            {busy ? 'Sequencing quietly…' : 'Publish sequence links'}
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
            <div className="pt-6">
              <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent arrivals</p>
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
    </div>
  );
}
