import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

type Step = { file: File; note: string };

export default function QuietSequencePage() {
  const { navigate } = useRouter();
  const [steps, setSteps] = useState<Step[]>([]);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<{ id: string; name: string; embed: string; n: number }[]>([]);
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drop — may feel slow. no hard limit.' : '');
    setSteps((prev) => [...prev, ...list.map((file) => ({ file, note: '' }))].slice(0, 16));
  }, []);

  const publish = async () => {
    if (!steps.length || busy) return;
    setBusy(true);
    const out: { id: string; name: string; embed: string; n: number }[] = [];
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const res = await publishLocalFile(s.file, {
        caption: s.note || title || undefined,
        cardTitle: `${i + 1}. ${s.file.name}`,
        meta: { desk: 'quietsequence', step: i + 1, title },
      });
      if (res.ok && res.id) {
        out.push({ id: res.id, name: s.file.name, embed: res.embed || shareUrls(res.id).embed, n: i + 1 });
      }
    }
    setLinks(out);
    setBusy(false);
    if (out.length) setSteps([]);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">quiet sequence</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Numbered quiet steps.</h1>
          <p className="text-neutral-400 text-sm mt-2 max-w-md mx-auto">Drop local files into a living sequence. Attach a short note to each. Soft size warnings only. Every step becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the pure file vault.</p>
        </motion.div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="sequence title (optional)"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-6 focus:outline-none"
        />

        <motion.div
          animate={{ borderColor: dragging ? '#0A84FF' : 'rgba(255,255,255,0.08)' }}
          className="glass rounded-[42px] p-8 border-2 border-dashed mb-6 text-center"
        >
          <p className="text-sm text-neutral-300">Drop files to add steps</p>
          <input
            type="file"
            multiple
            className="hidden"
            id="seq-input"
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              if (list.length) {
                const big = list.some((f) => f.size > 40 * 1024 * 1024);
                setWarn(big ? 'chunky drop — may feel slow. no hard limit.' : '');
                setSteps((prev) => [...prev, ...list.map((file) => ({ file, note: '' }))].slice(0, 16));
              }
            }}
          />
          <label htmlFor="seq-input" className="inline-block mt-4 text-xs px-4 py-2 rounded-full glass cursor-pointer">choose files</label>
        </motion.div>

        {warn && <p className="text-xs text-amber-300/80 text-center mb-4">{warn}</p>}

        <div className="space-y-3 mb-6">
          <AnimatePresence>
            {steps.map((s, i) => (
              <motion.div
                key={s.file.name + s.file.size + i}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs text-[#0A84FF] w-6">{i + 1}</span>
                  <p className="text-sm text-white truncate flex-1">{s.file.name}</p>
                  <span className="text-xs text-neutral-500">{pretty(s.file.size)}</span>
                  <button onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="text-xs text-neutral-500">remove</button>
                </div>
                <input
                  value={s.note}
                  onChange={(e) => {
                    const next = [...steps];
                    next[i] = { ...next[i], note: e.target.value };
                    setSteps(next);
                  }}
                  placeholder="quiet note for this step"
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!steps.length || busy}
          onClick={publish}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
        >
          {busy ? 'publishing…' : `publish sequence (${steps.length})`}
        </motion.button>

        {links.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-3">
            <p className="text-xs text-neutral-500 text-center">sequence published · discord embeds on every step</p>
            {links.map((l) => (
              <div key={l.id} className="glass rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-white">{l.n}. {l.name}</p>
                  <p className="text-xs text-neutral-500 truncate max-w-[220px]">{l.embed}</p>
                </div>
                <button onClick={() => navigator.clipboard.writeText(l.embed)} className="text-xs px-3 py-1.5 rounded-full glass">copy</button>
              </div>
            ))}
            <button onClick={() => navigate('share')} className="block mx-auto text-xs text-[#0A84FF]">view in shares</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
