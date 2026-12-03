import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

const SPECTRUM = ['#0A84FF', '#FF375F', '#30D158', '#FF9F0A', '#BF5AF2', '#64D2FF', '#FFD60A'];

export default function PrismHorizonPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [accents, setAccents] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; name: string; error?: string; color?: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    const newAccents = arr.map((_, i) => SPECTRUM[(files.length + i) % SPECTRUM.length]);
    setAccents(prev => [...prev, ...newAccents]);
    const big = arr.some(f => f.size > 40 * 1024 * 1024);
    setWarn(big || arr.length > 5 ? 'Large files or batches may feel slower in the browser. Soft warning only. Never hard limits.' : null);
    const imgs = arr.filter(f => f.type.startsWith('image/')).map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...imgs]);
  }, [files.length]);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const color = accents[i] || SPECTRUM[0];
      try {
        const res = await publishLocalFile(file, {
          caption: note.trim() || 'along the prism horizon',
          color,
          cardTitle: file.name,
          meta: { desk: 'prismhorizon', note: note.trim(), spectrumIndex: i },
        });
        out.push({ link: res.embed, name: file.name, error: res.error, color });
      } catch (e: any) {
        out.push({ name: file.name, error: e.message, color });
      }
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at bottom, ${accents[0] || '#0A84FF'}30, transparent 70%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accents[0] || '#0A84FF' }}>Prism Horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Files rise through the prism.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop local files into a living prism horizon. Each carries its own spectrum accent. Add a shared note. Every arrival becomes a polished share with a professional Discord embed on the link. Soft size warnings only. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            {previews.length ? (
              <div className="flex flex-wrap gap-3 justify-center">
                {previews.slice(0, 4).map((src, i) => (
                  <motion.div key={i} className="relative">
                    <motion.img
                      src={src}
                      alt=""
                      initial={{ y: 12, opacity: 0, scale: 0.96 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', delay: i * 0.06, stiffness: 120, damping: 18 }}
                      className="h-24 w-24 object-cover rounded-2xl shadow-lg"
                      style={{ boxShadow: `0 0 0 2px ${accents[i] || SPECTRUM[0]}40` }}
                    />
                  </motion.div>
                ))}
                {previews.length > 4 && <span className="text-neutral-500 self-center">+{previews.length - 4}</span>}
              </div>
            ) : (
              <>
                <p className="text-neutral-300 text-[15px]">Drop files or click</p>
                <p className="text-neutral-500 text-sm mt-1">prism arrivals</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-5 relative">
              <p className="text-sm text-neutral-400 mb-2">
                {files.length} file{files.length > 1 ? 's' : ''} to publish · {(files.reduce((a, f) => a + f.size, 0) / 1024 / 1024).toFixed(1)} MB
              </p>
              <div className="flex flex-wrap gap-2">
                {accents.slice(0, 8).map((c, i) => (
                  <span key={i} className="w-4 h-4 rounded-full" style={{ background: c }} />
                ))}
              </div>
            </div>
          )}

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Shared horizon note (optional)"
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-5 relative">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accents[0] || '#0A84FF' }}
          >
            {busy ? 'Rising through the prism…' : files.length ? `Publish ${files.length} along the prism` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3 relative"
              >
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4" style={{ borderLeft: `3px solid ${r.color || '#0A84FF'}` }}>
                    <p className="text-sm text-neutral-300 mb-1">{r.name}</p>
                    {r.link ? (
                      <>
                        <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-blue-400 break-all">{r.link}</a>
                        <p className="text-xs text-neutral-500 mt-1">Discord embed ready on this link</p>
                      </>
                    ) : (
                      <p className="text-sm text-red-400">{r.error}</p>
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
