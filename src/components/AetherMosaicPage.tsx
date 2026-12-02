import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AetherMosaicPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; link: string; warn?: string }[]>([]);
  const [composite, setComposite] = useState<{ id: string; link: string } | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).filter(f => f.type.startsWith('image/'));
    setFiles(prev => [...prev, ...next].slice(0, 16));
    setLinks([]);
    setComposite(null);
    setError('');
  }, []);

  const remove = (idx: number) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const makeComposite = async (): Promise<File | null> => {
    if (files.length < 1 || !canvasRef.current) return null;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const cols = Math.ceil(Math.sqrt(files.length));
    const cell = 400;
    canvas.width = cols * cell;
    canvas.height = Math.ceil(files.length / cols) * cell;

    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < files.length; i++) {
      const img = new Image();
      const url = URL.createObjectURL(files[i]);
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      const x = (i % cols) * cell;
      const y = Math.floor(i / cols) * cell;
      const scale = Math.max(cell / img.width, cell / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, x + (cell - w) / 2, y + (cell - h) / 2, w, h);
      URL.revokeObjectURL(url);
    }

    return new Promise(resolve => {
      canvas.toBlob(blob => {
        if (!blob) return resolve(null);
        resolve(new File([blob], `${(title || 'aether-mosaic').replace(/\s+/g, '-')}.jpg`, { type: 'image/jpeg' }));
      }, 'image/jpeg', 0.92);
    });
  };

  const publish = async (withComposite = true) => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    setProgress(0);
    const out: typeof links = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const res = await publishLocalFile(f, {
        caption: note.trim() || title.trim() || f.name,
        color: accent,
        cardTitle: title.trim() || f.name,
        meta: { desk: 'aethermosaic', mosaic: title.trim() || 'aether mosaic', index: i },
      });
      if (res.ok && res.id) {
        out.push({
          id: res.id,
          name: f.name,
          link: shareUrls(res.id).embed,
          warn: res.warn || undefined,
        });
      }
      setProgress(Math.round(((i + 1) / files.length) * (withComposite ? 75 : 100)));
    }
    setLinks(out);

    if (withComposite) {
      const comp = await makeComposite();
      if (comp) {
        const res = await publishLocalFile(comp, {
          caption: note || 'Aether mosaic composite',
          color: accent,
          cardTitle: `${title || 'Aether Mosaic'} composite`,
          meta: { desk: 'aethermosaic', kind: 'composite' },
        });
        if (res.ok && res.id) {
          setComposite({ id: res.id, link: shareUrls(res.id).embed });
        }
      }
      setProgress(100);
    }

    setBusy(false);
  };

  const totalSize = files.reduce((a, f) => a + f.size, 0);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12"
        >
          <p className="text-[#BF5AF2] text-sm tracking-widest uppercase mb-3">aether mosaic</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Aether mosaic.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-10">
            Drop local images into a luminous mosaic. Publish pieces or a single composite canvas. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.
          </p>

          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Mosaic title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#BF5AF2]/40"
          />

          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Shared note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#BF5AF2]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent glow</span>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#BF5AF2]/40 transition bg-black/20"
          >
            <input ref={inputRef} type="file" multiple accept="image/*" className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} image${files.length > 1 ? 's' : ''} ready` : 'Drop images or click to choose'}</p>
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
              {files.map((f, i) => (
                <div key={i} className="relative group">
                  <img src={URL.createObjectURL(f)} alt="" className="w-full aspect-square object-cover rounded-2xl" />
                  <button onClick={() => remove(i)} className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full text-xs text-white opacity-0 group-hover:opacity-100">×</button>
                </div>
              ))}
            </div>
          )}

          {totalSize > 40 * 1024 * 1024 && (
            <p className="text-xs text-amber-300/80 mb-4">large mosaic — may feel slow while uploading. nothing is blocked.</p>
          )}

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => publish(false)}
              disabled={!files.length || busy}
              className="flex-1 rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
              style={{ background: accent }}
            >
              {busy ? `publishing… ${progress}%` : 'publish pieces'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => publish(true)}
              disabled={!files.length || busy}
              className="flex-1 rounded-2xl py-3.5 text-sm font-medium border border-white/10 text-white disabled:opacity-40"
            >
              + composite
            </motion.button>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {(links.length > 0 || composite) && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready</p>
                {composite && (
                  <div className="glass rounded-2xl p-4">
                    <p className="text-xs text-neutral-400 mb-1">composite</p>
                    <p className="text-sm text-[#BF5AF2] break-all">{composite.link}</p>
                    <button onClick={() => navigate('share', composite.id)} className="text-xs text-white underline mt-2">view</button>
                  </div>
                )}
                {links.map(l => (
                  <div key={l.id} className="glass rounded-2xl p-4">
                    <p className="text-xs text-neutral-400 mb-1">{l.name}</p>
                    <p className="text-sm text-[#BF5AF2] break-all">{l.link}</p>
                    {l.warn && <p className="text-xs text-amber-300/70 mt-1">{l.warn}</p>}
                    <button onClick={() => navigate('share', l.id)} className="text-xs text-white underline mt-2">view</button>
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
