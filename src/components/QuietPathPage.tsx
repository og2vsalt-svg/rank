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

type Step = { file: File; note: string; id: string };

export default function QuietPathPage() {
  const { navigate } = useRouter();
  const [steps, setSteps] = useState<Step[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [dragging, setDragging] = useState(false);

  const addFiles = useCallback((list: File[]) => {
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky steps — may feel slow while reading. no hard limit.' : '');
    setSteps((prev) => [
      ...prev,
      ...list.map((file) => ({
        file,
        note: '',
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      })),
    ].slice(0, 16));
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files || []));
  }, [addFiles]);

  const publish = async () => {
    if (!steps.length || busy) return;
    setBusy(true);
    const out: { id: string; name: string; embed: string }[] = [];
    for (const step of steps) {
      const res = await publishLocalFile(step.file, {
        caption: step.note || title || undefined,
        color: accent,
        cardTitle: step.file.name,
        meta: { desk: 'quietpath', pathTitle: title || null, stepNote: step.note || null },
      });
      if (res.ok && res.id) {
        out.push({ id: res.id, name: step.file.name, embed: res.embed || shareUrls(res.id).embed });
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
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">quiet path</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">A living path.</h1>
          <p className="text-neutral-400 text-sm mt-2 max-w-md mx-auto">
            Drop local files into a sequential path. Attach a quiet note to each step. Shared title and accent.
            Soft size warnings only — never hard limits. Every step becomes a polished Discord embed link.
            Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
          </p>
        </motion.div>

        <motion.div
          animate={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          className="glass rounded-[42px] p-8 border-2 border-dashed mb-6 text-center transition"
        >
          <p className="text-sm text-neutral-300">Drop files here to start the path</p>
          <p className="text-xs text-neutral-500 mt-1">or click to browse · soft warnings only</p>
          <input
            type="file"
            multiple
            className="hidden"
            id="path-input"
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              if (list.length) addFiles(list);
            }}
          />
          <label htmlFor="path-input" className="inline-block mt-4 text-xs px-4 py-2 rounded-full glass cursor-pointer">
            choose files
          </label>
        </motion.div>

        {warn && <p className="text-xs text-amber-300/80 text-center mb-4">{warn}</p>}

        <div className="relative mb-8">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-white/10" />
          <AnimatePresence>
            {steps.map((step, i) => (
              <motion.div
                key={step.id}
                layout
                initial={{ opacity: 0, x: -20, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22, delay: i * 0.04 }}
                className="relative pl-14 pb-6"
              >
                <div
                  className="absolute left-4 top-4 w-4 h-4 rounded-full border-2"
                  style={{ borderColor: accent, background: accent + '33' }}
                />
                <div className="glass rounded-2xl p-4" style={{ borderColor: accent + '22' }}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-xl grid place-items-center text-[10px] text-white" style={{ background: accent }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{step.file.name}</p>
                      <p className="text-xs text-neutral-500">{pretty(step.file.size)}</p>
                    </div>
                    <button
                      onClick={() => setSteps(steps.filter((s) => s.id !== step.id))}
                      className="text-xs text-neutral-500 hover:text-red-400"
                    >
                      remove
                    </button>
                  </div>
                  <input
                    value={step.note}
                    onChange={(e) => {
                      const next = [...steps];
                      next[i] = { ...next[i], note: e.target.value };
                      setSteps(next);
                    }}
                    placeholder="quiet note for this step (optional)"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/30"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="path title (optional, used as fallback caption)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
          />
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-400">accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer"
            />
            <span className="text-xs text-neutral-500">{accent}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!steps.length || busy}
            onClick={publish}
            className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'publishing…' : `publish ${steps.length || ''} step${steps.length === 1 ? '' : 's'}`}
          </motion.button>
        </div>

        {links.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <p className="text-xs text-neutral-500 text-center">path ready · discord embeds on every step</p>
            {links.map((l) => (
              <div key={l.id} className="glass rounded-2xl p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{l.name}</p>
                  <p className="text-xs text-neutral-500 truncate">{l.embed}</p>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(l.embed)}
                  className="text-xs px-3 py-1.5 rounded-full glass"
                >
                  copy
                </button>
              </div>
            ))}
            <button onClick={() => navigate('share')} className="block mx-auto text-xs text-[#0A84FF]">
              view in shares
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
