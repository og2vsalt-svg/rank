import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function LumenQuillPage() {
  const { navigate } = useRouter();
  const [inscription, setInscription] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while sealing. No hard limits.' : null);
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (busy) return;
    if (!inscription.trim() && !items.length) return;
    setBusy(true);
    // Publish inscription as text file if present, then files
    const toPublish: { file: File; caption: string; id?: string }[] = [];
    if (inscription.trim()) {
      const blob = new Blob([inscription], { type: 'text/plain' });
      const file = new File([blob], 'inscription.txt', { type: 'text/plain' });
      toPublish.push({ file, caption: inscription.trim().slice(0, 120) });
    }
    for (const item of items) {
      if (item.status === 'done') continue;
      const caption = [inscription.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
      toPublish.push({ file: item.file, caption, id: item.id });
    }

    for (const p of toPublish) {
      const itemId = p.id;
      if (itemId) setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, status: 'uploading' } : i));
      try {
        const res = await publishLocalFile(p.file, {
          caption: p.caption,
          color: accent,
          cardTitle: p.file.name,
          meta: { desk: 'lumenquill', inscription: inscription.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        if (itemId) {
          setItems((prev) => prev.map((i) =>
            i.id === itemId
              ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
              : i
          ));
        } else if (res.ok && link) {
          // for pure note, show as a done item or just warn
          setWarn(null);
        }
      } catch (e: any) {
        if (itemId) setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, status: 'error', error: e.message } : i));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -left-12 w-72 h-72 bg-[#5AC8FA]/12 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-56 h-56 bg-[#5AC8FA]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Quill</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Inscribe and seal.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Write a short inscription and optionally drop local files into a quiet desk of sealed scrolls. Cards lift with staggered Apple spring animations and a soft ink-wash glow. Shared inscription, living accent, per-item notes, soft size warnings only — never hard limits. Polished Discord embeds on every published link. Distinct quill arrangement, human-crafted.
          </p>

          <textarea
            value={inscription}
            onChange={(e) => setInscription(e.target.value)}
            placeholder="Optional inscription or quiet note"
            rows={4}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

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
            <p className="text-neutral-300 text-[15px]">Drop optional files to seal with the note</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Ink accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 24, rotate: -1.5, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, rotate: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 20, delay: idx * 0.05 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5 relative overflow-hidden"
              >
                <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ background: `linear-gradient(135deg, ${accent}22, transparent 70%)` }} />
                <div className="flex items-center gap-4 relative">
                  {item.preview ? (
                    <img src={item.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">scroll</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                    <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                    {item.link && (
                      <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-sky-400 truncate block mt-0.5 text-left">{item.link}</button>
                    )}
                    {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                  </div>
                  <button
                    onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                    className="text-xs text-neutral-500 hover:text-white px-2"
                  >
                    remove
                  </button>
                </div>
                <input
                  value={item.note}
                  onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                  placeholder="Optional seal note"
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.004 }}
            onClick={publish}
            disabled={busy || (!inscription.trim() && !items.length)}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Sealing…' : (inscription.trim() || items.length) ? 'Seal & share' : 'Write or drop first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
