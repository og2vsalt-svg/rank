import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const ACCENTS = [
  { name: 'Apple Blue', hex: '#0A84FF' },
  { name: 'Violet', hex: '#AF52DE' },
  { name: 'Green', hex: '#30D158' },
  { name: 'Orange', hex: '#FF9F0A' },
];

export default function LumenOrbitDeskPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ name: string; id: string; warn?: string; url: string; thumb?: string; note?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('Orbit from Lumen');
  const [note, setNote] = useState('A quiet path around this moment.');
  const [accent, setAccent] = useState('#0A84FF');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    await addFiles(list, 'lumenorbitdesk');

    const newResults: typeof results = [];
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(Math.round(((i + 0.3) / list.length) * 100));
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      try {
        const pub = await publishLocalFile(file, {
          caption: note,
          cardTitle: title || file.name,
          color: accent,
          meta: { orbit: true, source: 'lumen-orbit-desk' },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            warn: pub.warn || undefined,
            url: urls.embed,
            thumb,
            note,
          });
        } else {
          setError(pub.error || 'upload failed for one file');
        }
      } catch (e: any) {
        setError(e?.message || 'upload error');
      }
      setProgress(Math.round(((i + 1) / list.length) * 100));
    }
    setResults(newResults);
    setUploading(false);
    setProgress(100);
  }, [addFiles, title, note, accent]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">lumen orbit desk</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">drop into orbit.<br />let them circle.</h1>
          <p className="text-neutral-400 text-lg max-w-md mx-auto">Files settle in a quiet orbit with staggered Apple springs on frosted glass. Shared note and accent shape every polished Discord embed. Soft size warnings only — never hard limits.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 120, damping: 22 }}
          className="mb-8 space-y-4 max-w-md mx-auto"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="embed title"
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/50 transition"
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="orbit note (becomes the caption)"
            rows={2}
            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#0A84FF]/50 transition resize-none"
          />
          <div className="flex flex-wrap gap-2 justify-center">
            {ACCENTS.map((a) => (
              <button
                key={a.hex}
                onClick={() => setAccent(a.hex)}
                className={`w-8 h-8 rounded-full border-2 transition ${accent === a.hex ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: a.hex }}
                title={a.name}
              />
            ))}
          </div>
        </motion.div>

        <motion.div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          animate={{
            scale: dragging ? 1.015 : 1,
            borderColor: dragging ? accent : 'rgba(255,255,255,0.08)',
            boxShadow: dragging ? `0 0 40px ${accent}30` : 'none',
          }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className="relative border-2 border-dashed rounded-3xl p-12 text-center bg-white/[0.02] backdrop-blur-xl cursor-pointer"
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <AnimatePresence mode="wait">
            {uploading ? (
              <motion.div key="uploading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <motion.div
                  className="w-16 h-16 mx-auto rounded-full border-2"
                  style={{ borderColor: accent, borderTopColor: 'transparent' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <p className="text-sm text-neutral-300">orbiting… {progress}%</p>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden max-w-xs mx-auto">
                  <motion.div className="h-full" style={{ backgroundColor: accent }} initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 100 }} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <motion.div
                  className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: accent + '20', color: accent }}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.5"/><circle cx="20" cy="12" r="1.5"/><circle cx="12" cy="20" r="1.5"/><circle cx="4" cy="12" r="1.5"/></svg>
                </motion.div>
                <p className="text-lg font-medium mb-1">Drop files or click to browse</p>
                <p className="text-sm text-neutral-500">No hard limits. Large files may feel slow in the browser.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-center text-sm text-red-400">{error}</motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-10 space-y-3">
              <p className="text-sm text-neutral-400 mb-2">in orbit — Discord embeds carry your note & accent</p>
              {results.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: i * 0.06, type: 'spring', stiffness: 160, damping: 20 }}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/5"
                  style={{ boxShadow: `0 0 20px ${accent}15` }}
                >
                  {r.thumb && <img src={r.thumb} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{r.name}</p>
                    {r.note && <p className="text-xs text-neutral-500 truncate mt-0.5">{r.note}</p>}
                    {r.warn && <p className="text-xs text-amber-400 mt-0.5">{r.warn}</p>}
                  </div>
                  <button onClick={() => navigator.clipboard.writeText(r.url)} className="px-4 py-1.5 rounded-full text-white text-xs font-medium transition" style={{ backgroundColor: accent }}>copy link</button>
                </motion.div>
              ))}
              <button onClick={() => navigate('home')} className="mt-4 text-sm text-neutral-500 hover:text-white transition">← back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
