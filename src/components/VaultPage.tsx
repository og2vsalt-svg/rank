import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import { shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function VaultPage() {
  const { files, addFiles, togglePublic, toggleStar, removeFile, folders, usedBytes } = useVault();
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [warn, setWarn] = useState('');
  const [dragging, setDragging] = useState(false);

  const filtered = useMemo(() => {
    return files.filter((f) => {
      const matchQ = !q || f.name.toLowerCase().includes(q.toLowerCase()) || (f.note || '').toLowerCase().includes(q.toLowerCase());
      const matchF = folder === 'all' || f.folder === folder;
      return matchQ && matchF;
    });
  }, [files, q, folder]);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    const big = [...list].some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drop — may feel slow while reading. no hard limit.' : '');
    await addFiles(list, folder === 'all' ? 'inbox' : folder);
  }, [addFiles, folder]);

  const publish = async (id: string) => {
    setBusyId(id);
    const res = await togglePublic(id);
    if (res.ok) {
      const urls = shareUrls(id);
      try { await navigator.clipboard.writeText(urls.embed); } catch {}
    }
    setBusyId(null);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 20 }}>
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">vault</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-2">Your quiet files.</h1>
          <p className="text-neutral-400 text-sm mb-8 max-w-lg leading-relaxed">Local first. Publish any to the share database for a polished Discord embed link. Soft warnings only. No hard limits.</p>

          <div className={`mb-6 rounded-3xl border-2 border-dashed p-8 text-center transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}>
            <p className="text-sm text-neutral-300">Drop files anywhere on this page to add them locally</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name or note"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            />
            <select value={folder} onChange={(e) => setFolder(e.target.value)} className="bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white">
              <option value="all">all folders</option>
              {folders.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <div className="grid gap-3">
            <AnimatePresence>
              {filtered.map((f, i) => (
                <motion.div
                  key={f.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ delay: i * 0.02, type: 'spring', stiffness: 200, damping: 24 }}
                  className="glass rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 shrink-0">
                    {f.type.startsWith('image/') ? 'img' : f.type.startsWith('text/') ? 'txt' : 'file'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{pretty(f.size)} · {f.folder} {f.public ? '· public' : ''}</p>
                    {f.note && <p className="text-xs text-neutral-400 mt-0.5 truncate">{f.note}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleStar(f.id)} className="text-xs text-neutral-400 hover:text-white">{f.starred ? '★' : '☆'}</button>
                    {!f.public ? (
                      <button disabled={busyId === f.id} onClick={() => publish(f.id)} className="text-xs px-3 py-1.5 rounded-full bg-[#0A84FF] text-white disabled:opacity-50">
                        {busyId === f.id ? '…' : 'share'}
                      </button>
                    ) : (
                      <button onClick={() => navigate('share', f.id)} className="text-xs px-3 py-1.5 rounded-full glass text-white">open</button>
                    )}
                    <button onClick={() => removeFile(f.id)} className="text-xs text-neutral-500 hover:text-red-400">trash</button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {!filtered.length && (
            <div className="text-center py-16 text-neutral-500 text-sm">
              nothing here yet. drop a file to begin.
            </div>
          )}

          <p className="mt-12 text-center text-xs text-neutral-600">local storage · {pretty(usedBytes)} used · all prior features stay</p>
        </motion.div>
      </div>
    </div>
  );
}
