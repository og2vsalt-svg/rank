import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function AnnotationDeskPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [annotations, setAnnotations] = useState<string[]>(['']);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const addAnnotation = () => setAnnotations((prev) => [...prev, '']);
  const updateAnnotation = (i: number, val: string) => {
    setAnnotations((prev) => prev.map((a, idx) => (idx === i ? val : a)));
  };
  const removeAnnotation = (i: number) => setAnnotations((prev) => prev.filter((_, idx) => idx !== i));

  const publish = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setResult(null);
    const cleanAnns = annotations.map((a) => a.trim()).filter(Boolean);
    const res = await publishLocalFile(file, {
      caption: caption.trim() || undefined,
      color: accent,
      cardTitle: file.name,
      meta: { annotations: cleanAnns, kind: 'annotation-desk' },
    });
    if (res.ok && res.id && res.embed) {
      setResult({ id: res.id, embed: res.embed, warn: res.warn });
    } else {
      setError(res.error || 'could not publish');
    }
    setBusy(false);
  };

  const hasLarge = file && file.size > 40 * 1024 * 1024;

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">annotation desk</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Notes on a file.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop one file and attach quiet annotations. Soft size warnings only. Polished Discord embeds on the link.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2.5rem] p-12 text-center border-2 border-dashed cursor-pointer transition-all duration-300 ${dragging ? 'border-[#0A84FF] bg-white/10 scale-[1.01]' : 'border-white/15 hover:border-white/30'}`}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
          />
          <p className="text-neutral-200 text-base">{file ? file.name : 'Drop one file or click to choose'}</p>
          {file && <p className="text-xs text-neutral-500 mt-2">{(file.size / 1024 / 1024).toFixed(1)} MB</p>}
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Large file — uploading may feel slow. No hard limits.
          </motion.p>
        )}

        <div className="space-y-3">
          <p className="text-xs text-neutral-500 uppercase tracking-widest">Annotations</p>
          {annotations.map((ann, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={ann}
                onChange={(e) => updateAnnotation(i, e.target.value)}
                placeholder={`Note ${i + 1}`}
                className="flex-1 glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
              />
              {annotations.length > 1 && (
                <button onClick={() => removeAnnotation(i)} className="px-3 text-neutral-500 hover:text-white">×</button>
              )}
            </div>
          ))}
          <button onClick={addAnnotation} className="text-xs text-[#0A84FF] hover:underline">+ add annotation</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared caption"
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
            <span className="text-xs text-neutral-400">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!file || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Publishing quietly…' : 'Publish annotated share'}
        </motion.button>

        <AnimatePresence>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>}
          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-4 space-y-2">
              <p className="text-sm text-white break-all">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard.writeText(result.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                <button onClick={() => navigate('share', result.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
