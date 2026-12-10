import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type WeaveThread = {
  id: string;
  file: File;
  note: string;
  status: 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  preview?: string;
};

export default function QuietLumenWeavePage() {
  const [threads, setThreads] = useState<WeaveThread[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback(async (list: FileList | null) => {
    if (!list?.length || busy) return;
    const arr = Array.from(list);
    const large = arr.some((f) => f.size > 40_000_000);
    setWarn(large ? 'Large threads — may feel slower while weaving. No hard limits.' : null);
    const next: WeaveThread[] = arr.map((file) => ({
      id: Math.random().toString(36).slice(2, 10),
      file,
      note: '',
      status: 'uploading',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setThreads((p) => [...next, ...p]);
    setBusy(true);
    for (const th of next) {
      try {
        const caption = [title.trim(), th.note].filter(Boolean).join(' — ') || th.file.name;
        const res = await publishLocalFile(th.file, {
          caption,
          color: accent,
          cardTitle: title.trim() || th.file.name,
          meta: { desk: 'quietlumenweave', note: th.note || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setThreads((p) => p.map((t) => t.id === th.id ? { ...t, status: res.ok ? 'done' : 'error', link, error: res.error } : t));
      } catch (e: any) {
        setThreads((p) => p.map((t) => t.id === th.id ? { ...t, status: 'error', error: e.message } : t));
      }
    }
    setBusy(false);
  }, [title, accent, busy]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 24 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -bottom-20 -right-16 w-96 h-96 bg-[#5AC8FA]/6 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Weave</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Weave local files into a living ribbon.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop several local files. They settle into a living horizontal weave of frosted glass threads with staggered Apple-style springs. Shared title, per-thread quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared weave title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Weave accent</span>
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center cursor-pointer hover:border-[#5AC8FA]/30 transition mb-6"
          >
            <p className="text-neutral-300 text-[15px]">Drop or click to weave local files</p>
            <p className="text-xs text-neutral-500 mt-1">Horizontal living ribbon. Soft warnings only.</p>
          </div>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
            <AnimatePresence>
              {threads.map((th, idx) => (
                <motion.div
                  key={th.id}
                  layout
                  initial={{ opacity: 0, x: 40, scale: 0.94 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 22, delay: idx * 0.05 }}
                  className="glass rounded-2xl p-4 min-w-[240px] snap-start border border-white/5 flex-shrink-0"
                >
                  {th.preview && <img src={th.preview} alt="" className="w-full h-28 object-cover rounded-xl mb-3" />}
                  <p className="text-sm font-medium text-white truncate mb-1">{th.file.name}</p>
                  <input
                    value={th.note}
                    onChange={(e) => setThreads((p) => p.map((t) => t.id === th.id ? { ...t, note: e.target.value } : t))}
                    placeholder="Thread note…"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 mb-2 focus:outline-none"
                  />
                  <p className="text-xs text-neutral-500">{th.status}</p>
                  {th.link && (
                    <a href={th.link} target="_blank" rel="noreferrer" className="text-xs text-[#5AC8FA] truncate block mt-1">{th.link}</a>
                  )}
                  {th.error && <p className="text-xs text-red-400 mt-1">{th.error}</p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {busy && <p className="text-xs text-neutral-500 text-center mt-6">Weaving…</p>}
        </motion.div>
      </div>
    </div>
  );
}
