import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AetherQuietLedgerPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [shared, setShared] = useState('');
  const [color, setColor] = useState('#AF52DE');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [results, setResults] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles((p) => [...p, ...arr]);
    const mb = arr.reduce((s, f) => s + f.size, 0) / 1024 / 1024;
    if (mb > 45) setWarn('Large drop may feel slow while uploading. No hard limits.');
  }, []);

  const seal = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    const urls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const res = await publishLocalFile(file, {
        caption: notes[i] || shared || file.name,
        color,
        cardTitle: file.name,
        meta: { desk: 'aetherquietledger', step: i + 1 },
      });
      if (res.ok && res.id) urls.push(shareUrls(res.id).app);
    }
    setResults(urls);
    setStatus('done');
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[36px] p-8 border border-white/5"
        >
          <p className="text-[12px] tracking-[0.2em] uppercase text-[#AF52DE] mb-2">Aether Quiet Ledger</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Ledger quietly.</h1>
          <p className="text-neutral-400 text-[15px] leading-relaxed mb-7">
            Drop local files into a living ledger. Numbered entries, per-file notes, shared caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.004 }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
            onClick={() => ref.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-12 text-center mb-6 cursor-pointer hover:border-[#AF52DE]/40 transition bg-black/10"
          >
            <p className="text-neutral-200">Drop here</p>
            <input ref={ref} type="file" multiple className="hidden" onChange={(e) => e.target.files && add(e.target.files)} />
          </motion.div>

          <input value={shared} onChange={(e) => setShared(e.target.value)} placeholder="shared ledger caption" className="w-full bg-black/20 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white mb-4" />

          <div className="flex items-center gap-3 mb-5">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-14 rounded-xl border border-white/10" />
            <span className="text-xs text-neutral-500">living accent</span>
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center gap-3 mb-2 p-2 rounded-xl bg-white/5">
                <span className="text-xs text-neutral-500 w-6">{i+1}</span>
                <span className="text-sm text-white flex-1 truncate">{f.name}</span>
                <input value={notes[i] || ''} onChange={(e) => setNotes((p) => ({...p, [i]: e.target.value}))} placeholder="note" className="text-xs bg-transparent border border-white/10 rounded px-2 py-1 w-24 text-white" />
              </motion.div>
            ))}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300 mb-3 text-center">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={seal}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white mt-4 disabled:opacity-40 bg-gradient-to-b from-[#AF52DE] to-[#7B2CBF]"
          >
            {status === 'uploading' ? 'Sealing…' : 'Seal ledger'}
          </motion.button>

          {results.length > 0 && (
            <div className="mt-5 text-center">
              {results.map((u) => <button key={u} onClick={() => navigate('share', u.split('/').pop() || '')} className="block text-sm text-[#AF52DE] hover:underline mx-auto">{u}</button>)}
              <p className="text-xs text-neutral-500 mt-2">Discord embeds ready</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
