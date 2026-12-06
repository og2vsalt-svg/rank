import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useVault } from './VaultContext';
import { useRouter } from './Router';

export default function LumenCentralPage() {
  const { files, usedBytes } = useVault();
  const { navigate } = useRouter();
  const [drops, setDrops] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; url: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setDrops((prev) => [...prev, ...next].slice(0, 16));
    const big = next.filter((f) => f.size > 40 * 1024 * 1024);
    if (big.length) setWarns((w) => [...w, `${big.length} large file${big.length > 1 ? 's' : ''} — may feel slow. No hard limits.`]);
  }, []);

  const publish = async () => {
    if (!drops.length || status === 'uploading') return;
    setStatus('uploading');
    setLinks([]);
    setProgress(0);
    const results: { id: string; name: string; url: string }[] = [];
    for (let i = 0; i < drops.length; i++) {
      const file = drops[i];
      try {
        const res = await publishLocalFile(file, {
          caption: note.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'lumencentral', accent },
        });
        if (res.ok && res.id) {
          results.push({ id: res.id, name: file.name, url: shareUrls(res.id).app });
        }
      } catch {}
      setProgress(Math.round(((i + 1) / drops.length) * 100));
    }
    setLinks(results);
    setStatus(results.length ? 'done' : 'idle');
    setDrops([]);
  };

  const mb = (usedBytes / 1024 / 1024).toFixed(1);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-32 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[48px] p-10 md:p-14 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#0A84FF] mb-3 uppercase">Lumen Central</p>
          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-white mb-4">Everything in one quiet place.</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed mb-10 max-w-xl">
            Your private vault and quick shares live together here. Drop local files. Soft size warnings only. Every link ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mb-10">
            <div className="bg-black/30 rounded-3xl p-5 border border-white/5">
              <p className="text-neutral-500 text-xs mb-1">In vault</p>
              <p className="text-2xl font-semibold text-white">{files.length}</p>
            </div>
            <div className="bg-black/30 rounded-3xl p-5 border border-white/5">
              <p className="text-neutral-500 text-xs mb-1">Stored</p>
              <p className="text-2xl font-semibold text-white">{mb} MB</p>
            </div>
            <div className="bg-black/30 rounded-3xl p-5 border border-white/5">
              <p className="text-neutral-500 text-xs mb-1">Ready to share</p>
              <p className="text-2xl font-semibold text-white">{drops.length}</p>
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/50'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/50')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/50');
              if (e.dataTransfer.files.length) add(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-[32px] p-14 text-center mb-8 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <p className="text-neutral-200 text-[16px] font-medium">{drops.length ? `${drops.length} file${drops.length > 1 ? 's' : ''} waiting` : 'Drop files or click to choose'}</p>
            <p className="text-neutral-500 text-sm mt-2">local files become permanent Discord-ready links</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && add(e.target.files)} />
          </div>

          {drops.length > 0 && (
            <div className="mb-6 max-h-40 overflow-y-auto space-y-1 text-sm text-neutral-400">
              {drops.map((f, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="truncate pr-4">{f.name}</span>
                  <span className="text-xs tabular-nums">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-14 h-14 rounded-2xl border border-white/10 bg-transparent cursor-pointer" />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Quiet note for the batch"
              rows={2}
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
            />
          </div>

          {warns.map((w, i) => <p key={i} className="text-[13px] text-amber-300/80 mb-2 text-center">{w}</p>)}

          {status === 'uploading' && (
            <div className="mb-6 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div className="h-full bg-[#0A84FF]" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }} />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={!drops.length || status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[16px] font-medium text-white disabled:opacity-40 transition shadow-2xl"
            style={{ background: accent }}
          >
            {status === 'uploading' ? `Publishing… ${progress}%` : status === 'done' ? 'Published' : 'Publish to Lumen'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-2.5">
                {links.map((l) => (
                  <button key={l.id} onClick={() => navigate('share', l.id)} className="block w-full text-left text-[14px] text-[#0A84FF] hover:underline truncate py-1">
                    {l.name}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-3">Discord embeds live on every link</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <button onClick={() => navigate('vault')} className="text-sm text-neutral-400 hover:text-white transition">
              Open full vault →
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
