import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { publishLocalFile } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function AuroraVaultPage() {
  const { files, addFiles } = useVault();
  const [dragging, setDragging] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [warn, setWarn] = useState('');

  const recent = useMemo(() => [...files].slice(-24).reverse(), [files]);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    const big = [...list].some(f => f.size > 50 * 1024 * 1024);
    setWarn(big ? 'large drop — may take a moment. no hard limit, just patience.' : '');
    await addFiles(list, 'aurora');
  }, [addFiles]);

  const shareOne = async (file: any) => {
    setBusyId(file.id);
    setWarn('');
    let blobFile: File;
    if (file.url?.startsWith('data:')) {
      const res = await fetch(file.url);
      const blob = await res.blob();
      blobFile = new File([blob], file.name, { type: file.type });
    } else {
      blobFile = new File([], file.name, { type: file.type });
    }
    const res = await publishLocalFile(blobFile, {
      caption: note || `Aurora drop · ${file.name}`,
      color: '#0A84FF',
      cardTitle: 'Aurora Vault',
      meta: { aurora: true },
    });
    if (res.ok && res.embed) {
      try { await navigator.clipboard.writeText(res.embed); } catch {}
      setWarn('shared. polished Discord embed link copied.');
    } else {
      setWarn(res.error || 'share failed.');
    }
    setBusyId(null);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">aurora vault</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Soft light on your drops.</h1>
          <p className="text-neutral-400 text-base mb-10 max-w-lg leading-relaxed">
            A quiet timeline of local files. Drop anything. Share with refined Discord embeds. Soft size notes only — never hard limits.
          </p>

          <div
            className={`mb-10 rounded-3xl border-2 border-dashed p-12 text-center transition-all duration-300 ${
              dragging ? 'border-[#0A84FF] bg-white/8 scale-[1.01]' : 'border-white/12'
            }`}
          >
            <p className="text-sm text-neutral-300">Drop files to light the vault</p>
          </div>

          <div className="mb-8">
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="optional caption for embeds"
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/50 transition"
            />
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {recent.map((f, i) => (
                <motion.div
                  key={f.id}
                  layout
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 28, delay: i * 0.03 }}
                  className="glass rounded-2xl p-4 flex items-center justify-between group"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate font-medium">{f.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{pretty(f.size)} · {f.type || 'file'}</p>
                  </div>
                  <button
                    disabled={busyId === f.id}
                    onClick={() => shareOne(f)}
                    className="ml-4 px-4 py-1.5 rounded-full bg-[#0A84FF]/90 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-40"
                  >
                    {busyId === f.id ? 'sharing…' : 'share'}
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {!recent.length && (
              <p className="text-center text-sm text-neutral-600 py-12">vault is quiet — drop something to begin</p>
            )}
          </div>

          {warn && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 text-xs text-amber-300/90 text-center"
            >
              {warn}
            </motion.p>
          )}

          <p className="mt-16 text-center text-xs text-neutral-600">
            prior desks preserved · Apple-style springs · Discord embeds on every link · no hard limits
          </p>
        </motion.div>
      </div>
    </div>
  );
}
