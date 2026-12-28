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

export default function SilkWhisperCascadePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#AF52DE');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80_000_000 ? 'Large files may take a moment. No hard limits — only a soft note.' : null);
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
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => i.id === item.id ? { ...i, status: 'uploading' } : i));
      try {
        const fullCaption = [title.trim(), caption.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
        const res = await publishLocalFile(item.file, {
          caption: fullCaption,
          color,
          cardTitle: title.trim() || item.file.name,
          meta: { desk: 'silkwhispercascade', accent: color },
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
  };

  const previewTitle = title.trim() || 'Silk Whisper Cascade';
  const previewDesc = caption.trim() || 'Files cascade in quiet staggered whispers. Soft size warnings only. Polished Discord embeds on every link.';

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 68, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-2">Silk Whisper Cascade</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Quiet cascading whispers.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a staggered cascade. Shared title, living accent, per-item notes, and Apple spring motion. Soft size warnings only — never hard limits. Every share uploads to the public database with polished Discord embeds.
          </p>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <div className="flex items-center gap-3 bg-black/30 border border-white/10 rounded-2xl px-4 py-3">
              <span className="text-sm text-neutral-400">Accent</span>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-10 h-8 rounded cursor-pointer bg-transparent border-0" />
              <span className="text-xs text-neutral-500">{color}</span>
            </div>
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared caption (appears in Discord embed)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-white/30 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#AF52DE]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files here</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse · cascade settles with springs</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative">
            <AnimatePresence>
              {items.map((item, index) => {
                const side = index % 2 === 0 ? 'mr-auto' : 'ml-auto';
                const offset = index % 2 === 0 ? { x: -12 } : { x: 12 };
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96, ...offset }}
                    animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 22, delay: index * 0.04 }}
                    className={`glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5 max-w-md ${side}`}
                    style={{ borderColor: `${color}22` }}
                  >
                    <div className="flex items-center gap-4">
                      {item.preview ? (
                        <img src={item.preview} alt="" className="w-12 h-12 rounded-xl object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500">file</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate text-white">{item.file.name}</p>
                        <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.status}</p>
                        {item.link && (
                          <button onClick={() => navigate('share', item.link!.split('/').pop() || '')} className="text-xs text-[#AF52DE] truncate block mt-0.5 text-left">{item.link}</button>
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
                      placeholder="Optional whisper note"
                      className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 mb-6 rounded-2xl overflow-hidden border border-white/10 bg-black/40"
          >
            <div className="px-4 py-2 text-[11px] text-neutral-500 border-b border-white/5">Live Discord embed preview</div>
            <div className="p-4 flex gap-4">
              <div className="w-1 rounded-full" style={{ background: color }} />
              <div>
                <p className="text-sm font-medium text-white">{previewTitle}</p>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{previewDesc}</p>
                <p className="text-[11px] text-neutral-500 mt-2">rankvault · soft warnings only</p>
              </div>
            </div>
          </motion.div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: color }}
          >
            {busy ? 'Sharing…' : items.length ? `Share ${items.length} file${items.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
