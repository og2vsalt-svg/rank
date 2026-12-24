import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenForgePage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('Quiet drop');
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#0A84FF');
  const [result, setResult] = useState<{ embed: string; warn?: string; id: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (arr[0]) setFile(arr[0]);
  }, []);

  const publish = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await publishLocalFile(file, {
        caption: caption || title,
        color,
        cardTitle: title || file.name,
      });
      if (res.ok && res.embed && res.id) {
        setResult({ embed: res.embed, warn: res.warn || undefined, id: res.id });
      }
    } catch {}
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-20 px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">lumen forge</p>
          <h1 className="text-5xl font-semibold tracking-tight">Compose a refined share.</h1>
          <p className="text-neutral-400 mt-3 max-w-lg mx-auto">Shape the title, caption, and accent. Drop one local file. Live Discord-style preview. Soft size warnings only — never hard limits.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-5">
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="card title"
              className="w-full bg-white/5 rounded-2xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-[#0A84FF]/40"
            />
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="quiet caption for the embed"
              rows={3}
              className="w-full bg-white/5 rounded-2xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-[#0A84FF]/40 resize-none"
            />
            <div className="flex items-center gap-3">
              <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-12 rounded-full cursor-pointer border border-white/20" />
              <span className="text-sm text-neutral-400">accent</span>
            </div>

            <motion.div
              whileHover={{ scale: 1.01 }}
              className="glass rounded-[1.75rem] p-12 text-center border-2 border-dashed border-white/10 cursor-pointer"
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) add(e.dataTransfer.files); }}
              onClick={() => inputRef.current?.click()}
            >
              <input ref={inputRef} type="file" hidden onChange={e => e.target.files && add(e.target.files)} />
              <p className="text-lg">{file ? file.name : 'Drop a file into the forge'}</p>
              <p className="text-xs text-neutral-500 mt-2">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB · large drops may feel slow` : 'click or drag · no hard limits'}</p>
            </motion.div>

            {file && !result && (
              <button
                onClick={publish}
                disabled={busy}
                className="w-full py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-60"
              >
                {busy ? 'forging share…' : 'publish with embed'}
              </button>
            )}
          </div>

          <div>
            <p className="text-xs text-neutral-500 mb-3 uppercase tracking-widest">live preview</p>
            <motion.div
              layout
              className="glass rounded-2xl overflow-hidden border border-white/10"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            >
              <div className="h-1.5" style={{ background: color }} />
              <div className="p-5">
                <p className="font-medium text-sm truncate">{title || 'Quiet drop'}</p>
                <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{caption || 'A refined share from rankvault'}</p>
                {file && <p className="text-[11px] text-neutral-500 mt-3">{file.name}</p>}
              </div>
            </motion.div>

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 glass rounded-2xl p-4"
                >
                  {result.warn && <p className="text-xs text-amber-400 mb-2">{result.warn}</p>}
                  <a href={result.embed} className="text-[#0A84FF] text-sm break-all underline">{result.embed}</a>
                  <button
                    onClick={() => navigator.clipboard.writeText(result.embed)}
                    className="mt-2 block text-xs text-neutral-400 hover:text-white"
                  >copy link</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button onClick={() => navigate('')} className="mt-12 text-sm text-neutral-500 hover:text-white">← home</button>
      </div>
    </div>
  );
}
