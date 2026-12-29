import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function SilkTimelinePage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(20).then(setShares);
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 50_000_000 ? 'Large timeline — may feel slower while publishing. No hard limits.' : null);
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
          meta: { desk: 'silktimeline', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p: any) => p.map((i: any) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
        if (res.ok) {
          const updated = await listPublicShares(20);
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
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5 relative overflow-hidden mb-8"
        >
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-[#5AC8FA]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Silk Timeline</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet vertical timeline.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living timeline of recent public shares. Shared caption, living accent, per-item notes, staggered Apple spring animations. Soft size warnings only — never hard limits. Every share link ships with polished Discord embeds and uploads to the public database. Distinct vertical flow from pure vaults.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to add to the timeline</p>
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
            placeholder="Optional shared caption"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Timeline accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="space-y-3 mb-6">
            <AnimatePresence>
              {items.map((item: any, idx: number) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 24, delay: idx * 0.03 }}
                  className="glass rounded-2xl p-4 flex items-center gap-4 border border-white/5"
                >
                  {item.preview ? <img src={item.preview} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 rounded-lg bg-white/5 grid place-items-center text-[9px] text-neutral-500">file</div>}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                    <p className="text-xs text-neutral-500">{item.status}</p>
                    {item.link && <button onClick={() => navigate('share', item.link.split('/').pop() || '')} className="text-xs text-sky-400 truncate block">{item.link}</button>}
                  </div>
                  <button onClick={() => setItems((p: any) => p.filter((i: any) => i.id !== item.id))} className="text-xs text-neutral-500 hover:text-white">remove</button>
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
            {busy ? 'Adding to timeline…' : items.length ? `Add ${items.length} to timeline` : 'Drop a file first'}
          </motion.button>
        </motion.div>

        <div className="relative pl-8 border-l border-white/10 space-y-8">
          {shares.map((share, idx) => (
            <motion.div
              key={share.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20, delay: idx * 0.04 }}
              className="glass rounded-2xl p-5 border border-white/5 relative"
            >
              <div className="absolute -left-[33px] top-6 w-3 h-3 rounded-full bg-[#5AC8FA] border-2 border-black" />
              <p className="text-sm font-medium text-white mb-1">{share.name || 'Untitled'}</p>
              {share.caption && <p className="text-xs text-neutral-400 mb-2">{share.caption}</p>}
              <p className="text-xs text-neutral-500 mb-2">{new Date(share.createdAt || '').toLocaleString()} · {(share.size / 1024 / 1024).toFixed(1)} MB</p>
              <button onClick={() => navigate('share', share.id)} className="text-xs text-sky-400">Open share →</button>
            </motion.div>
          ))}
          {shares.length === 0 && <p className="text-neutral-500 text-sm">No public shares yet. Drop a file to start the timeline.</p>}
        </div>
      </div>
    </div>
  );
}
