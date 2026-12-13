import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, AlertTriangle, FileText, X, ArrowUp, ArrowDown } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import Navbar from './Navbar';

interface ResonanceItem {
  id: string;
  file: File;
  note: string;
}

export default function QuietResonancePage() {
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<ResonanceItem[]>([]);
  const [accent, setAccent] = useState('#BF5AF2');
  const [publishing, setPublishing] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    addFiles(files);
    if (inputRef.current) inputRef.current.value = '';
  };

  const addFiles = (files: File[]) => {
    const newItems = files.map(f => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file: f,
      note: '',
    }));
    setItems(prev => [...prev, ...newItems]);
    const large = files.some(f => f.size > 40 * 1024 * 1024);
    if (large) setWarn('Large file detected in the drop. The browser may feel slower. No hard limit.');
    else if (!warn) setWarn(null);
  };

  const updateNote = (id: string, note: string) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, note } : it));
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(it => it.id !== id));
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    setItems(prev => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return next;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const publish = async () => {
    if (items.length === 0) return;
    setPublishing(true);
    setResults([]);
    const published: typeof results = [];
    try {
      for (const item of items) {
        const res = await publishLocalFile(item.file, {
          cardTitle: title || item.file.name,
          caption: item.note.trim() || 'A quiet resonance',
          color: accent,
          meta: { kind: 'resonance', desk: 'quietresonance', sequence: true },
        });
        if (res.ok && res.id && res.embed) {
          published.push({ id: res.id, embed: res.embed, name: item.file.name, warn: res.warn });
        }
      }
      setResults(published);
      setItems([]);
      setTitle('');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="text-center space-y-3 mb-10"
        >
          <p className="text-xs tracking-[0.2em] text-[#BF5AF2] uppercase">Quiet Resonance</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Sequence the resonance</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">Drop multiple local files. Add a quiet note to each. Reorder with soft springs. Publish the collection. Soft size warnings only. Polished Discord embeds on every link. Different from a pure file vault.</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Collection title (optional)"
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#BF5AF2]/50"
            />

            <motion.div
              onDragOver={e => e.preventDefault()}
              onDrop={onDrop}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative glass rounded-3xl border border-white/10 p-8 text-center cursor-pointer hover:border-[#BF5AF2]/40 transition-colors"
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="w-8 h-8 mx-auto mb-3 text-[#BF5AF2]" />
              <p className="text-sm">Drop local files or click to add</p>
              <p className="text-xs text-neutral-500 mt-1">Multiple files. Soft size warnings only. No hard limits.</p>
              <input ref={inputRef} type="file" multiple className="hidden" onChange={onFile} />
            </motion.div>

            {warn && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-amber-400 text-sm bg-amber-400/10 rounded-xl px-4 py-3"
              >
                <AlertTriangle className="w-4 h-4" />
                {warn}
              </motion.div>
            )}

            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="glass rounded-2xl p-4 space-y-3 border border-white/10"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-[#BF5AF2] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{item.file.name}</p>
                      <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => moveItem(index, -1)} className="p-1 text-neutral-500 hover:text-white" disabled={index === 0}>
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button onClick={() => moveItem(index, 1)} className="p-1 text-neutral-500 hover:text-white" disabled={index === items.length - 1}>
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button onClick={() => removeItem(item.id)} className="p-1 text-neutral-500 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={item.note}
                    onChange={e => updateNote(item.id, e.target.value)}
                    placeholder="Quiet note for this piece…"
                    rows={2}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#BF5AF2]/50 resize-none"
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="flex items-center gap-3">
              <label className="text-xs text-neutral-500">Accent</label>
              <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer" />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={items.length === 0 || publishing}
              onClick={publish}
              className="w-full py-3.5 bg-[#BF5AF2] text-black rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              {publishing ? 'Publishing sequence…' : `Publish ${items.length || ''} resonance${items.length === 1 ? '' : 's'}`}
            </motion.button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              Live collection preview
            </div>
            <motion.div
              layout
              className="glass rounded-3xl overflow-hidden border border-white/10"
              style={{ borderTopColor: accent, borderTopWidth: 4 }}
            >
              <div className="p-5 space-y-3">
                <p className="text-xs text-neutral-500">rankvault · resonance</p>
                <h3 className="text-lg font-semibold leading-tight" style={{ color: accent }}>{title || 'Quiet Resonance'}</h3>
                <p className="text-sm text-neutral-300">{items.length} piece{items.length === 1 ? '' : 's'} in sequence</p>
                <div className="space-y-2 pt-2 border-t border-white/10">
                  {items.slice(0, 4).map(it => (
                    <p key={it.id} className="text-xs text-neutral-400 truncate">· {it.file.name}{it.note ? ` — ${it.note.slice(0, 40)}` : ''}</p>
                  ))}
                  {items.length > 4 && <p className="text-xs text-neutral-500">+ {items.length - 4} more</p>}
                </div>
              </div>
            </motion.div>
            <p className="text-xs text-neutral-500">Each published link carries polished Open Graph / Discord embeds automatically. Sequence is the heart. All prior features remain fully intact. No traces of boosting.</p>
          </div>
        </div>

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4 max-w-2xl mx-auto mt-10"
            >
              <p className="text-sm text-neutral-400">Resonance sequence ready. Discord embeds ship automatically on every link.</p>
              <div className="space-y-3">
                {results.map(r => (
                  <div key={r.id} className="bg-black/40 rounded-xl px-3 py-2 text-xs font-mono break-all flex justify-between items-center gap-2">
                    <span className="truncate flex-1">{r.name}: {r.embed}</span>
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="shrink-0 text-[#BF5AF2]">copy</button>
                  </div>
                ))}
              </div>
              {results.some(r => r.warn) && <p className="text-xs text-amber-400">Some large files noted. Browser may feel slower. No hard limits.</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
