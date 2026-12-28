import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface MosaicItem {
  id: string;
  file: File;
  preview: string | null;
  note: string;
  link?: string;
}

export default function LumenQuietMosaicPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<MosaicItem[]>([]);
  const [title, setTitle] = useState('Quiet mosaic');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: MosaicItem[] = [];
    let large = false;
    Array.from(files).forEach((f) => {
      if (f.size > 80_000_000) large = true;
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : null;
      next.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        file: f,
        preview,
        note: '',
      });
    });
    setItems((prev) => [...prev, ...next]);
    setWarn(large ? 'Some files are large — the browser may feel slow. No hard limits.' : null);
  }, []);

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const publishAll = async () => {
    if (items.length === 0 || busy) return;
    setBusy(true);
    const updated = [...items];
    for (let i = 0; i < updated.length; i++) {
      const it = updated[i];
      if (it.link) continue;
      try {
        const res = await publishLocalFile(it.file, {
          caption: it.note.trim() || undefined,
          color: accent,
          cardTitle: `${title} — ${it.file.name}`,
          meta: { desk: 'lumen-quiet-mosaic', mosaicTitle: title },
        });
        if (res.ok && res.id) {
          updated[i] = { ...it, link: shareUrls(res.id).app };
        }
      } catch {
        // continue others
      }
    }
    setItems(updated);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Lumen Quiet Mosaic</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Arrange quiet images.</h1>
          <p className="text-neutral-400 text-[16px] max-w-2xl mx-auto leading-relaxed">
            Drop several local images into a soft mosaic. Shared title and living accent. Per-item notes. Staggered Apple springs. Live Discord-ready links. Soft size warnings only — never hard limits.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8 max-w-2xl mx-auto">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared mosaic title"
            className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
          />
          <div className="flex items-center gap-3 bg-black/30 border border-white/10 rounded-2xl px-4 py-2">
            <label className="text-sm text-neutral-400">Accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-9 h-9 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
          </div>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-10 cursor-pointer hover:border-white/30 transition bg-black/10"
        >
          <p className="text-neutral-300 text-[15px]">Drop images here</p>
          <p className="text-neutral-500 text-sm mt-1">or click to browse — multiple files welcome</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        {warn && <p className="text-center text-[13px] text-amber-300/80 mb-6">{warn}</p>}

        <AnimatePresence>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map((it, idx) => (
              <motion.div
                key={it.id}
                layout
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.03 }}
                className="glass rounded-2xl overflow-hidden border border-white/5 group relative"
              >
                {it.preview ? (
                  <img src={it.preview} alt="" className="w-full aspect-square object-cover" />
                ) : (
                  <div className="w-full aspect-square grid place-items-center text-neutral-500 text-sm">{it.file.name}</div>
                )}
                <div className="p-3 space-y-2">
                  <input
                    value={it.note}
                    onChange={(e) => updateNote(it.id, e.target.value)}
                    placeholder="Quiet note"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none"
                  />
                  {it.link ? (
                    <button
                      onClick={() => navigate('share', it.link!.split('/').pop() || '')}
                      className="text-[#5AC8FA] text-xs break-all text-left w-full"
                    >
                      {it.link}
                    </button>
                  ) : (
                    <p className="text-[11px] text-neutral-500">not yet shared</p>
                  )}
                </div>
                <button
                  onClick={() => remove(it.id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition text-neutral-400 hover:text-white text-xs bg-black/40 rounded-full w-6 h-6 grid place-items-center"
                >
                  ×
                </button>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>

        {items.length > 0 && (
          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy}
            className="mt-10 mx-auto block rounded-2xl px-8 py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#5AC8FA]"
          >
            {busy ? 'Sharing mosaic…' : 'Share all as Discord-ready links'}
          </motion.button>
        )}
      </div>
    </div>
  );
}
