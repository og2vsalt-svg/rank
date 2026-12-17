import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietEchoWeavePage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ name: string; id: string; warn?: string; url: string; thumb?: string; size: number; note: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [weaveName, setWeaveName] = useState('Quiet echo weave');
  const [caption, setCaption] = useState('Files weaving through quiet echoes. Soft size notes only.');
  const [accent, setAccent] = useState('#5AC8FA');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    await addFiles(list, 'quietechoweave');

    const newResults: typeof results = [];
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      setProgress(Math.round(((i + 0.4) / list.length) * 100));
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      try {
        const pub = await publishLocalFile(file, {
          caption,
          cardTitle: weaveName || file.name,
          color: accent,
          meta: { weave: weaveName },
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
            note: '',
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
  }, [addFiles, weaveName, caption, accent]);

  const updateNote = (id: string, note: string) => {
    setResults(prev => prev.map(r => r.id === id ? { ...r, note } : r));
  };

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
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-14"
        >
          <p className="text-[#5AC8FA] text-sm tracking-wide mb-3">quiet echo weave</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-5 leading-[1.02]">files that weave<br />through quiet echoes.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">Name the weave, shape the embed caption and accent, then drop local files. They settle as floating cards on a soft horizontal timeline with gentle connecting threads. Each becomes its own permanent Discord-ready link. Soft size warnings only — no hard limits, no boosting.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">weave name</label>
            <input
              value={weaveName}
              onChange={(e) => setWeaveName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/50"
              placeholder="Quiet echo weave"
            />
            <label className="block text-xs text-neutral-500">caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/50 resize-none"
              placeholder="A quiet weave..."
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
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.05 }}
            className="flex items-center justify-center"
          >
            <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{weaveName || 'Untitled weave'}</div>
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
            scale: dragging ? 1.015 : 1,
            borderColor: dragging ? accent : 'rgba(255,255,255,0.08)',
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="relative border-2 border-dashed rounded-3xl p-20 text-center bg-white/[0.025] backdrop-blur-2xl cursor-pointer mb-12"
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
              <motion.div key="uploading" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="w-20 h-20 mx-auto rounded-full border-2 border-white/20 animate-spin" style={{ borderTopColor: accent }} />
                <p className="text-base text-neutral-300">weaving files… {progress}%</p>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden max-w-sm mx-auto">
                  <motion.div className="h-full" style={{ background: accent }} initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 80, damping: 20 }} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center" style={{ background: `${accent}22`, color: accent }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
                </div>
                <p className="text-2xl font-medium mb-2">Drop files to weave</p>
                <p className="text-sm text-neutral-500">or click to browse. Large files may feel slow in the browser — nothing is blocked.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {error && (
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center text-sm text-red-400 mb-8">{error}</motion.p>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative overflow-x-auto pb-8 mb-12">
              <div className="flex items-start gap-0 min-w-max px-4">
                {results.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.09, type: 'spring', stiffness: 80, damping: 14 }}
                    className="relative flex flex-col items-center"
                  >
                    {i > 0 && (
                      <div className="absolute -left-8 top-12 w-16 h-px" style={{ background: `${accent}44` }} />
                    )}
                    <div className="glass rounded-2xl p-4 w-48 shadow-2xl">
                      {r.thumb && (
                        <img src={r.thumb} alt="" className="w-full h-24 object-cover rounded-xl mb-2" />
                      )}
                      <p className="text-xs font-medium truncate">{r.name}</p>
                      <p className="text-[10px] text-neutral-500">{prettySize(r.size)}</p>
                      {r.warn && <p className="text-[10px] text-amber-400 mt-1">{r.warn}</p>}
                      <input
                        value={r.note}
                        onChange={(e) => updateNote(r.id, e.target.value)}
                        placeholder="note"
                        className="mt-2 w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] focus:outline-none"
                      />
                      <button
                        onClick={() => navigator.clipboard.writeText(r.url)}
                        className="mt-2 w-full px-3 py-1.5 rounded-full text-white text-[10px] font-medium"
                        style={{ background: accent }}
                      >
                        copy link
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {results.length > 0 && (
          <button onClick={() => navigate('home')} className="mt-4 text-sm text-neutral-500 hover:text-white transition block mx-auto">← back home</button>
        )}
      </div>
    </div>
  );
}
