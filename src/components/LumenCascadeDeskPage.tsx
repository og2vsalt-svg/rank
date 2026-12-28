import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

type CascadeItem = {
  file: File;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function LumenCascadeDeskPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<CascadeItem[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(8).then(setRecent).catch(() => setRecent([]));
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large cascades may feel a bit slower to publish. Soft note only — never a hard limit.' : null);
    const next: CascadeItem[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const fullNote = [sharedTitle.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption: fullNote,
          color: accent,
          cardTitle: sharedTitle.trim() || 'Lumen Cascade',
          meta: { desk: 'lumencascadedesk', accent, kind: 'cascade' },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setItems((p) => p.map((i) =>
          i.id === item.id
            ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
            : i
        ));
      } catch (e: any) {
        setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
    listPublicShares(8).then(setRecent).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 68, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Lumen Cascade Desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Flowing multi-file cascade.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Drop local files into a refined vertical cascade. Shared title, living accent glow, per-item notes, staggered Apple springs, live Discord-ready links. Soft size warnings only.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 mb-8">
            <input
              value={sharedTitle}
              onChange={(e) => setSharedTitle(e.target.value)}
              placeholder="Cascade title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 w-fit">
              <span className="text-xs text-neutral-500 mr-1">accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-6 rounded cursor-pointer bg-transparent border-0" />
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-8 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the cascade</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse · any file type</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-6">{warn}</p>}

          <div className="space-y-3 mb-8">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -24, y: 12 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: index * 0.04 }}
                  className="glass rounded-2xl p-4 border border-white/5 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-medium text-white" style={{ background: accent + '33' }}>
                    {item.file.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{item.file.name}</p>
                    <p className="text-[11px] text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                      placeholder="Note for this file"
                      className="mt-1 w-full bg-transparent text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                    />
                    {item.link && (
                      <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-[11px] text-[#5AC8FA] mt-1 block truncate">{item.link}</button>
                    )}
                    {item.error && <p className="text-[11px] text-red-400 mt-1">{item.error}</p>}
                  </div>
                  <button
                    onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                    className="text-[11px] text-neutral-400 hover:text-white"
                  >
                    remove
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Cascading…' : items.length ? `Publish cascade of ${items.length}` : 'Add files first'}
          </motion.button>
        </motion.div>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 90, damping: 20 }}
            className="mt-12"
          >
            <p className="text-[13px] text-neutral-500 mb-4 tracking-wide">Recent arrivals</p>
            <div className="space-y-2">
              {recent.slice(0, 5).map((share) => (
                <button
                  key={share.id}
                  onClick={() => navigate('share', share.id)}
                  className="w-full text-left glass rounded-2xl p-4 border border-white/5 hover:border-white/15 transition flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate">{share.cardTitle || share.name || 'Untitled'}</p>
                    <p className="text-[11px] text-neutral-500 truncate">{share.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
