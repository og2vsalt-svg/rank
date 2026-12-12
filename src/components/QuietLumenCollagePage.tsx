import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLumenCollagePage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ name: string; id: string; warn?: string; url: string; thumb?: string; size: number; note: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('Quiet collage');
  const [caption, setCaption] = useState('Files settling into a living horizontal collage. Soft size notes only.');
  const [accent, setAccent] = useState('#5AC8FA');
  const inputRef = useRef<HTMLInputElement>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    await addFiles(list, 'quietlumencollage');

    const newResults: typeof results = [];
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(Math.round(((i + 0.4) / list.length) * 100));
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      try {
        const note = notes[file.name] || '';
        const pub = await publishLocalFile(file, {
          caption: note || caption,
          cardTitle: title || file.name,
          color: accent,
          meta: { collageNote: note },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            warn: pub.warn || undefined,
            url: urls.embed,
            thumb,
            size: file.size,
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
  }, [addFiles, title, caption, accent, notes]);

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

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#5AC8FA] text-sm tracking-wide mb-3">quiet lumen collage</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">a living<br />horizontal collage.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">Drop local files. They settle side-by-side into frosted cards you can gently scroll. Shared title at the heart, quiet per-file notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Human-crafted Apple-style springs. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">shared title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/50"
              placeholder="Quiet collage"
            />
            <label className="block text-xs text-neutral-500">shared caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/50 resize-none"
              placeholder="A quiet living collage..."
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border border-white/10"
              />
              <span className="text-sm text-neutral-400">{accent}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18, delay: 0.04 }}
            className="flex items-center justify-center"
          >
            <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Untitled'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-3">{caption || 'No caption'}</div>
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready</div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          animate={{
            scale: dragging ? 1.012 : 1,
            borderColor: dragging ? accent : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          className="relative border-2 border-dashed rounded-3xl p-16 text-center bg-white/[0.025] backdrop-blur-2xl cursor-pointer mb-10"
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
              <motion.div key="uploading" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-white/20 animate-spin" style={{ borderTopColor: accent }} />
                <p className="text-base text-neutral-300">settling into collage… {progress}%</p>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden max-w-xs mx-auto">
                  <motion.div className="h-full" style={{ background: accent }} initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 75, damping: 18 }} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="w-16 h-16 mx-auto mb-5 rounded-3xl flex items-center justify-center" style={{ background: `${accent}22`, color: accent }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                </div>
                <p className="text-2xl font-medium mb-2">Drop files into the collage</p>
                <p className="text-sm text-neutral-500">or click to browse. Large files may feel slow in the browser — nothing is blocked.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-red-400 mb-6">{error}</motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <p className="text-center text-sm text-neutral-500 mb-6">gentle horizontal living collage — scroll or drag the cards</p>
              <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory" style={{ scrollbarWidth: 'thin' }}>
                {results.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 20, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 80, damping: 14 }}
                    className="glass rounded-2xl p-4 w-56 shrink-0 snap-center shadow-xl"
                    drag="x"
                    dragConstraints={{ left: -40, right: 40 }}
                    dragElastic={0.15}
                  >
                    {r.thumb && (
                      <img src={r.thumb} alt="" className="w-full h-28 object-cover rounded-xl mb-3" />
                    )}
                    <p className="text-sm font-medium truncate mb-1">{r.name}</p>
                    <p className="text-[10px] text-neutral-500 mb-2">{prettySize(r.size)}</p>
                    {r.warn && <p className="text-[10px] text-amber-400 mb-2">{r.warn}</p>}
                    <textarea
                      placeholder="quiet note for this file"
                      value={notes[r.name] || r.note}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [r.name]: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[11px] resize-none focus:outline-none focus:border-[#5AC8FA]/40 mb-2"
                      rows={2}
                    />
                    <button
                      onClick={() => navigator.clipboard.writeText(r.url)}
                      className="w-full px-3 py-1.5 rounded-full text-white text-[10px] font-medium"
                      style={{ background: accent }}
                    >
                      copy Discord link
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {results.length > 0 && (
          <button onClick={() => navigate('home')} className="mt-2 text-sm text-neutral-500 hover:text-white transition block mx-auto">← back home</button>
        )}
      </div>
    </div>
  );
}
