import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';

const AURORA_COLORS = ['#0A84FF', '#5AC8FA', '#BF5AF2', '#FF9F0A', '#30D158', '#FF375F'];

export default function LumenAuroraPage() {
  const { addFiles } = useVault();
  const fileRef = useRef<HTMLInputElement>(null);
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState(AURORA_COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [warning, setWarning] = useState('');
  const [justPublished, setJustPublished] = useState<string[]>([]);

  const load = async () => {
    const list = await listPublicShares(36);
    setShares(list);
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setAccent(AURORA_COLORS[Math.floor(Math.random() * AURORA_COLORS.length)]);
    }, 4200);
    return () => clearInterval(id);
  }, []);

  const handleFiles = (list: FileList | File[] | null) => {
    const arr = list ? Array.from(list) : [];
    setFiles(arr);
    const big = arr.find((f) => f.size > 40 * 1024 * 1024);
    setWarning(big ? `Large file (${big.name}). Upload may feel slow — never refused.` : '');
  };

  const publish = async () => {
    if (!files.length && !caption.trim()) return;
    setBusy(true);
    setJustPublished([]);
    try {
      if (files.length) await addFiles(files, 'aurora');
      const ids: string[] = [];
      const toSend = files.length ? files : [new File([caption], 'aurora.txt', { type: 'text/plain' })];
      for (const f of toSend) {
        const res = await publishLocalFile(f, {
          caption: caption || f.name,
          author: 'aurora',
          color: accent,
          cardTitle: (caption || f.name).slice(0, 60),
        });
        if (res.ok && res.id) ids.push(res.id);
        else setWarning(res.error || 'one file failed');
      }
      if (ids.length) {
        setJustPublished(ids);
        setCaption('');
        setFiles([]);
        await load();
        setTimeout(() => setJustPublished([]), 4000);
      }
    } catch (e: any) {
      setWarning(e?.message || 'issue');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <motion.div
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl"
          style={{ background: accent }}
          animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.1, 0.95, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/3 -right-32 w-80 h-80 rounded-full blur-3xl"
          style={{ background: AURORA_COLORS[(AURORA_COLORS.indexOf(accent) + 2) % AURORA_COLORS.length] }}
          animate={{ x: [0, -30, 15, 0], y: [0, 25, -15, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-4xl mx-auto relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 16 }}>
          <p className="text-sm font-medium mb-3 tracking-wide" style={{ color: accent }}>lumen aurora</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">shift the light across your drops.</h1>
          <p className="text-neutral-400 text-lg mb-8">Drop one or many local files. Shared caption, living aurora accent. Soft size warnings only. Every link ships with polished Discord embeds and lands in the public database.</p>
        </motion.div>

        <div className="glass rounded-3xl p-6 mb-10 apple-card">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
            className="border border-dashed border-white/20 rounded-2xl p-8 text-center cursor-pointer mb-4"
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
            <p className="text-white text-lg">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'drop files for the aurora'}</p>
            {files.length > 0 && <p className="text-neutral-500 text-sm mt-2 truncate">{files.map(f => f.name).join(', ')}</p>}
          </div>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="shared aurora caption"
            className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none mb-4"
          />
          {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={publish}
            disabled={busy || (!files.length && !caption.trim())}
            className="w-full py-3 rounded-full text-white font-medium disabled:opacity-40 transition-colors"
            style={{ background: accent }}
          >
            {busy ? 'sending through the lights…' : 'publish aurora'}
          </motion.button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {shares.map((s) => (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className={`glass rounded-2xl p-4 apple-card relative overflow-hidden ${justPublished.includes(s.id) ? 'ring-2' : ''}`}
                style={{ ringColor: accent }}
              >
                {justPublished.includes(s.id) && (
                  <motion.div
                    className="absolute inset-0"
                    style={{ background: `${accent}22` }}
                    initial={{ opacity: 0.9, scale: 0.8 }}
                    animate={{ opacity: 0, scale: 1.4 }}
                    transition={{ duration: 1.4 }}
                  />
                )}
                <p className="text-sm font-medium text-white truncate">{s.caption || s.name}</p>
                <p className="text-xs text-neutral-500 mt-1">{s.author || 'aurora'} · {new Date(s.createdAt || '').toLocaleTimeString()}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(shareUrls(s.id).embed)}
                  className="mt-3 text-xs font-medium"
                  style={{ color: accent }}
                >
                  copy embed link
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {!shares.length && <p className="text-neutral-500 text-sm text-center mt-10">the aurora is waiting for the first drop.</p>}
      </div>
    </div>
  );
}
