import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function SilkGalaxyPrismPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(16).then(setShares);
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 50_000_000 ? 'Large galaxy — may feel slower while publishing. No hard limits.' : null);
    const next = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p: any) => p.map((i: any) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const caption = [sharedNote.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'silkgalaxyprism', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p: any) => p.map((i: any) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
        if (res.ok) {
          const updated = await listPublicShares(16);
          setShares(updated);
        }
      } catch (e: any) {
        setItems((p: any) => p.map((i: any) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden mb-10"
        >
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#BF5AF2]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-[#5AC8FA]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Silk Galaxy Prism</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Orbital prism cascade.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-xl">
            Drop local files into a living radial galaxy of overlapping prism layers with gentle rotational drift and staggered Apple spring animations. Shared caption, living accent, per-item notes. Soft size warnings only — never hard limits. Every share link ships with polished Discord embeds and uploads to the public database. Distinct orbital prism arrangement from pure vaults or linear timelines.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-14 text-center mb-7 cursor-pointer hover:border-[#BF5AF2]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the galaxy core</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared caption for the prism"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#BF5AF2]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Prism accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            <AnimatePresence>
              {items.map((item: any, idx: number) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, rotate: -6, scale: 0.9 }}
                  animate={{ opacity: 1, rotate: (idx % 5 - 2) * 1.5, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22, delay: idx * 0.04 }}
                  className="glass rounded-2xl p-4 border border-white/5 relative"
                >
                  {item.preview ? <img src={item.preview} alt="" className="w-full h-16 rounded-lg object-cover mb-2" /> : <div className="w-full h-16 rounded-lg bg-white/5 grid place-items-center text-[9px] text-neutral-500 mb-2">file</div>}
                  <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">{item.status}</p>
                  {item.link && <button onClick={() => navigate('share', item.link.split('/').pop() || '')} className="text-xs text-sky-400 truncate block mt-1">{item.link}</button>}
                  <button onClick={() => setItems((p: any) => p.filter((i: any) => i.id !== item.id))} className="absolute top-2 right-2 text-xs text-neutral-500 hover:text-white">×</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling into prism…' : items.length ? `Settle ${items.length} into galaxy` : 'Drop a file first'}
          </motion.button>
        </motion.div>

        <div className="relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5 -translate-x-1/2 pointer-events-none" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
            {shares.map((share, idx) => (
              <motion.div
                key={share.id}
                initial={{ opacity: 0, y: 30, rotate: idx % 2 === 0 ? -2 : 2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 18, delay: idx * 0.05 }}
                className="glass rounded-3xl p-6 border border-white/5"
                style={{ transform: `translateY(${(idx % 3) * 8}px)` }}
              >
                <div className="w-2 h-2 rounded-full mb-3" style={{ background: accent }} />
                <p className="text-sm font-medium text-white mb-1">{share.name || 'Untitled'}</p>
                {share.caption && <p className="text-xs text-neutral-400 mb-2">{share.caption}</p>}
                <p className="text-xs text-neutral-500 mb-3">{new Date(share.createdAt || '').toLocaleString()} · {(share.size / 1024 / 1024).toFixed(1)} MB</p>
                <button onClick={() => navigate('share', share.id)} className="text-xs text-sky-400">Open share →</button>
              </motion.div>
            ))}
          </div>
          {shares.length === 0 && <p className="text-neutral-500 text-sm text-center mt-8">No public shares yet. Drop a file to seed the galaxy.</p>}
        </div>
      </div>
    </div>
  );
}
