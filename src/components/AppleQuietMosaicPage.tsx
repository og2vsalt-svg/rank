import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AppleQuietMosaicPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 12));
    const big = next.some((f) => f.size > 40_000_000);
    setWarn(big ? 'One or more large files — publishing may take a moment. Soft warning only, no hard limit.' : null);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const created: string[] = [];
    try {
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: title || file.name,
          color: accent,
          cardTitle: title || 'Quiet mosaic',
          meta: { desk: 'applequietmosaic', note: note || undefined, mosaic: true },
        });
        if (res.ok && res.id) {
          created.push(shareUrls(res.id).app);
        }
      }
      setLinks(created);
    } catch (e) {
      console.error(e);
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-32 -left-20 w-80 h-80 bg-[#5AC8FA]/5 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Apple Quiet Mosaic</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">A living grid of local files.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Drop several local files. They settle into a staggered Apple spring mosaic under a shared title and optional note. Soft size warnings only — never hard limits. Each published link lands in the public database with polished Discord embeds.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Quiet note for the mosaic (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30');
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files or click to select several</p>
            <p className="text-[13px] text-neutral-500 mt-1">Images, documents, anything · soft warnings only</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.06 }}
                  className="glass rounded-2xl p-4 text-sm text-white truncate"
                >
                  {f.name}
                  <div className="text-[11px] text-neutral-500 mt-1">{(f.size / 1024 / 1024).toFixed(1)} MB</div>
                </motion.div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Living accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.015 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling the mosaic…' : 'Publish mosaic quietly'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-3"
              >
                <p className="text-sm text-neutral-400">Published links (Discord-ready):</p>
                {links.map((link, i) => (
                  <button
                    key={i}
                    onClick={() => navigate('share', link.split('/').pop() || '')}
                    className="block text-sm text-blue-400 truncate text-left hover:underline w-full"
                  >
                    {link}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
