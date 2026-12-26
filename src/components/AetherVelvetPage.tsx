import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

interface Item {
  file: File;
  note: string;
}

export default function AetherVelvetPage() {
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed?: string; error?: string }[]>([]);
  const [warn, setWarn] = useState('');

  const onFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const big = [...list].some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'aether but large — may feel slow. no hard limit.' : '');
    setItems((prev) => [...prev, ...Array.from(list).map((file) => ({ file, note: '' }))].slice(0, 9));
  };

  const publish = async () => {
    if (!items.length) return;
    setBusy(true);
    setResults([]);
    const outs: { embed?: string; error?: string }[] = [];
    for (const it of items) {
      const res = await publishLocalFile(it.file, {
        cardTitle: title.trim() || it.file.name,
        caption: it.note.trim() || title || undefined,
        color: '#AF52DE',
        meta: { desk: 'aethervelvet' },
      });
      outs.push(res.ok && res.id ? { embed: res.embed || shareUrls(res.id).embed } : { error: res.error || 'failed' });
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
        >
          <p className="text-[12px] uppercase tracking-[0.18em] text-white/40">aether velvet</p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.035em]">an aether velvet of files</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-white/55">
            Drop files into a soft aether velvet. Shared title, per-item notes, staggered Apple-style springs. Each piece publishes with a polished Discord embed. Soft size warnings only. All prior features preserved. No traces of boosting.
          </p>
        </motion.div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="velvet title (optional)"
          className="glass mt-8 w-full rounded-2xl px-4 py-3 text-[14px] outline-none"
        />

        <motion.label
          whileHover={{ y: -2 }}
          className="mt-4 block cursor-pointer rounded-[28px] glass p-8 border border-dashed border-white/15 hover:border-[#AF52DE]/50 transition text-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
        >
          <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} disabled={busy} />
          <p className="text-white font-medium">drop files to deepen the velvet</p>
        </motion.label>

        {warn && <p className="mt-3 text-sm text-amber-300/90 text-center">{warn}</p>}

        <div className="mt-6 space-y-3">
          <AnimatePresence>
            {items.map((it, i) => (
              <motion.div
                key={it.file.name + it.file.size + i}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 110, damping: 18, delay: i * 0.03 }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex justify-between">
                  <p className="text-[14px] font-medium truncate">{it.file.name}</p>
                  <button onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-[12px] text-white/40">remove</button>
                </div>
                <input
                  value={it.note}
                  onChange={(e) => {
                    const next = [...items];
                    next[i] = { ...next[i], note: e.target.value };
                    setItems(next);
                  }}
                  placeholder="aether note…"
                  className="mt-2 w-full bg-transparent text-[13px] outline-none placeholder:text-white/30"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={publish}
          disabled={!items.length || busy}
          className="mt-6 w-full rounded-full bg-[#AF52DE] px-4 py-3 text-[15px] font-medium text-white disabled:opacity-40"
        >
          {busy ? 'settling…' : 'publish aether velvet'}
        </motion.button>

        {results.length > 0 && (
          <div className="mt-6 space-y-2">
            {results.map((r, i) => (
              <div key={i} className="glass rounded-2xl px-4 py-3 text-[13px]">
                {r.embed ? <p className="break-all text-[#AF52DE]">{r.embed}</p> : <p className="text-red-300">{r.error}</p>}
              </div>
            ))}
          </div>
        )}

        <p className="mt-12 text-center text-xs text-neutral-600">aether velvet joins the vault. nothing removed.</p>
      </main>
    </div>
  );
}
