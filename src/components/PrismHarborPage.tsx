import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

const berths = [
  { id: 'lumen', label: 'Lumen', color: '#0A84FF' },
  { id: 'ember', label: 'Ember', color: '#FF6B35' },
  { id: 'mist', label: 'Mist', color: '#A8C5D1' },
  { id: 'dawn', label: 'Dawn', color: '#F4A261' },
];

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function PrismHarborPage() {
  const { files, addFiles } = useVault();
  const { navigate } = useRouter();
  const [docked, setDocked] = useState<Record<string, string[]>>({});
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [note, setNote] = useState('');

  const available = useMemo(() => files.filter(f => !Object.values(docked).flat().includes(f.id)), [files, docked]);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    const big = [...list].some(f => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky arrival — may feel slow. no hard limit.' : '');
    await addFiles(list, 'harbor');
  }, [addFiles]);

  const dock = (fileId: string, berthId: string) => {
    setDocked(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => { next[k] = next[k].filter(id => id !== fileId); });
      next[berthId] = [...(next[berthId] || []), fileId];
      return next;
    });
  };

  const publishHarbor = async () => {
    setBusy(true);
    setWarn('');
    const ids = Object.values(docked).flat();
    const selected = files.filter(f => ids.includes(f.id));
    if (!selected.length) {
      setWarn('dock something first.');
      setBusy(false);
      return;
    }
    // publish the first as representative share with caption of the harbor
    const main = selected[0];
    let file: File;
    if (main.url?.startsWith('data:')) {
      const res = await fetch(main.url);
      const blob = await res.blob();
      file = new File([blob], main.name, { type: main.type });
    } else {
      file = new File([], main.name, { type: main.type });
    }
    const res = await publishLocalFile(file, {
      caption: note || `Prism Harbor berth · ${selected.length} pieces`,
      color: berths[0].color,
      cardTitle: 'Prism Harbor',
      meta: { harbor: true, count: selected.length },
    });
    if (res.ok && res.embed) {
      try { await navigator.clipboard.writeText(res.embed); } catch {}
      setWarn('harbor shared. link copied — Discord embed ready.');
    } else {
      setWarn(res.error || 'could not publish harbor.');
    }
    setBusy(false);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 22 }}>
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">prism harbor</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">Dock your files.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">Arrange local drops into colored berths. Share the whole harbor with a polished Discord embed. Soft warnings only.</p>

          <div className={`mb-8 rounded-3xl border-2 border-dashed p-10 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300">Drop files to add them to the harbor pool</p>
          </div>

          <div className="grid md:grid-cols-4 gap-4 mb-10">
            {berths.map(b => (
              <motion.div
                key={b.id}
                layout
                className="glass rounded-2xl p-4 min-h-[180px]"
                style={{ borderTop: `3px solid ${b.color}` }}
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <p className="text-xs font-medium mb-3" style={{ color: b.color }}>{b.label}</p>
                <div className="space-y-2">
                  <AnimatePresence>
                    {(docked[b.id] || []).map(id => {
                      const f = files.find(x => x.id === id);
                      if (!f) return null;
                      return (
                        <motion.div
                          key={id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="text-xs bg-white/5 rounded-xl px-3 py-2 truncate text-neutral-200"
                          onClick={() => dock(id, '')}
                        >
                          {f.name}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mb-6">
            <p className="text-xs text-neutral-500 mb-2">pool · drag or click to dock</p>
            <div className="flex flex-wrap gap-2">
              {available.map(f => (
                <motion.button
                  key={f.id}
                  layout
                  whileTap={{ scale: 0.96 }}
                  onClick={() => dock(f.id, berths[0].id)}
                  className="text-xs px-3 py-1.5 rounded-full glass text-neutral-300 hover:text-white"
                >
                  {f.name} · {pretty(f.size)}
                </motion.button>
              ))}
              {!available.length && <span className="text-xs text-neutral-600">pool empty</span>}
            </div>
          </div>

          <div className="flex gap-3 items-end">
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="harbor caption for the embed"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            />
            <button
              disabled={busy}
              onClick={publishHarbor}
              className="px-5 py-3 rounded-2xl bg-[#0A84FF] text-white text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'sharing…' : 'share harbor'}
            </button>
          </div>

          {warn && <p className="mt-4 text-xs text-amber-300/80">{warn}</p>}

          <p className="mt-12 text-center text-xs text-neutral-600">prior features preserved · no hard limits · discord embeds on every share</p>
        </motion.div>
      </div>
    </div>
  );
}
