import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, AlertTriangle, Image as ImageIcon, FileText, Music, Video, File, X } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import { useVault } from './VaultContext';

type OrbitItem = {
  id: string;
  file: File;
  note: string;
  preview?: string;
  angle: number;
};

export default function QuietOrbitPage() {
  const { addFiles } = useVault();
  const [items, setItems] = useState<OrbitItem[]>([]);
  const [title, setTitle] = useState('');
  const [orbitNote, setOrbitNote] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setItems(prev => prev.map((it, i) => ({
      ...it,
      angle: (i / Math.max(prev.length, 1)) * 360
    })));
  }, [items.length]);

  const placeItems = (files: File[]) => {
    const next: OrbitItem[] = files.map((f, idx) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (f.type.startsWith('image/')) {
        preview = URL.createObjectURL(f);
      }
      const angle = ((items.length + idx) / Math.max(items.length + files.length, 1)) * 360;
      return { id, file: f, note: '', preview, angle };
    });
    setItems(prev => [...prev, ...next]);
    const big = files.find(f => f.size > 40 * 1024 * 1024);
    if (big) setWarn('Large file detected. Encoding and upload may feel slower. No hard limit.');
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files);
    if (!list.length) return;
    placeItems(list);
  }, [items.length]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    placeItems(Array.from(e.target.files));
    if (fileRef.current) fileRef.current.value = '';
  };

  const updateNote = (id: string, note: string) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, note } : it));
  };

  const remove = (id: string) => {
    setItems(prev => {
      const item = prev.find(it => it.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter(it => it.id !== id);
    });
  };

  const primary = items[0]?.file;
  const previewTitle = title || primary?.name || 'Untitled orbit';
  const previewNote = orbitNote || items.map(it => it.note).filter(Boolean).join(' · ') || 'A quiet orbit from rankvault.';

  const publish = async () => {
    if (!items.length) return;
    setPublishing(true);
    try {
      const files = items.map(it => it.file);
      await addFiles(files as any);
      const caption = [
        orbitNote,
        ...items.map((it, i) => it.note ? `${i + 1}. ${it.note}` : null).filter(Boolean),
      ].filter(Boolean).join('\n');
      const res = await publishLocalFile(primary, {
        cardTitle: title || primary.name,
        caption: caption || 'Quiet orbit sequence',
        color: accent,
        meta: {
          orbit: items.map(it => ({ name: it.file.name, note: it.note, size: it.file.size, angle: it.angle })),
          kind: 'orbit',
        },
      });
      if (res.ok && res.id && res.embed) {
        setResult({ id: res.id, embed: res.embed, warn: res.warn });
        items.forEach(it => it.preview && URL.revokeObjectURL(it.preview));
        setItems([]);
        setTitle('');
        setOrbitNote('');
      } else {
        alert(res.error || 'Publish failed');
      }
    } finally {
      setPublishing(false);
    }
  };

  const iconFor = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-4 h-4" />;
    if (type.startsWith('video/')) return <Video className="w-4 h-4" />;
    if (type.startsWith('audio/')) return <Music className="w-4 h-4" />;
    if (type.includes('text') || type.includes('pdf')) return <FileText className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const radius = 140;

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="text-center space-y-3"
        >
          <p className="text-xs tracking-[0.2em] text-[#BF5AF2] uppercase">Quiet Orbit</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Circle the center</h1>
          <p className="text-neutral-400 text-lg">Drop local files. They settle into a living circular orbit of frosted glass cards with soft Apple-style springs. Add quiet notes to each, then publish. Soft size warnings only.</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              onDragOver={e => e.preventDefault()}
              onDrop={onDrop}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              className="relative glass rounded-3xl border border-white/10 p-8 text-center cursor-pointer hover:border-[#BF5AF2]/40 transition-colors min-h-[180px]"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-10 h-10 mx-auto mb-4 text-[#BF5AF2]" />
              <p className="text-lg">Drop files or click to browse</p>
              <p className="text-sm text-neutral-500 mt-1">They form a quiet orbit. No hard limits.</p>
              <input ref={fileRef} type="file" multiple className="hidden" onChange={onFile} />
            </motion.div>

            {warn && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-2 text-amber-400 text-sm bg-amber-400/10 rounded-xl px-4 py-3"
              >
                <AlertTriangle className="w-4 h-4" />
                {warn}
              </motion.div>
            )}

            <div ref={containerRef} className="relative mx-auto w-[360px] h-[360px] flex items-center justify-center">
              <div className="absolute w-24 h-24 rounded-full glass border border-white/20 flex items-center justify-center text-xs text-neutral-400">
                center
              </div>
              <AnimatePresence>
                {items.map((it) => {
                  const rad = (it.angle * Math.PI) / 180;
                  const x = Math.cos(rad) * radius;
                  const y = Math.sin(rad) * radius;
                  return (
                    <motion.div
                      key={it.id}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1, x, y }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ type: 'spring', stiffness: 140, damping: 16 }}
                      className="absolute glass rounded-2xl overflow-hidden border border-white/10 w-20 group"
                      style={{ left: '50%', top: '50%', marginLeft: -40, marginTop: -40 }}
                    >
                      <div className="aspect-square bg-white/5 flex items-center justify-center relative">
                        {it.preview ? (
                          <img src={it.preview} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-[#BF5AF2]">{iconFor(it.file.type)}</div>
                        )}
                      </div>
                      <div className="p-1.5">
                        <input
                          value={it.note}
                          onChange={e => updateNote(it.id, e.target.value)}
                          placeholder="Note"
                          className="w-full bg-transparent text-[9px] text-neutral-400 focus:outline-none placeholder:text-neutral-600"
                        />
                      </div>
                      <button
                        onClick={() => remove(it.id)}
                        className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 bg-black/70 rounded-full p-0.5 text-xs transition"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Orbit title"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#BF5AF2]/50"
              />
              <textarea
                value={orbitNote}
                onChange={e => setOrbitNote(e.target.value)}
                placeholder="Overall quiet note for the embed"
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#BF5AF2]/50 resize-none"
              />
              <div className="flex items-center gap-3">
                <label className="text-xs text-neutral-500">Accent</label>
                <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer" />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!items.length || publishing}
              onClick={publish}
              className="w-full py-3.5 bg-[#BF5AF2] text-black rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              {publishing ? 'Publishing…' : 'Publish orbit & generate embed'}
            </motion.button>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm text-neutral-400">
                Live Discord embed preview
              </div>
              <motion.div
                layout
                className="glass rounded-3xl overflow-hidden border border-white/10"
                style={{ borderTopColor: accent, borderTopWidth: 4 }}
              >
                <div className="p-5 space-y-3">
                  <p className="text-xs text-neutral-500">rankvault · orbit</p>
                  <h3 className="text-lg font-semibold leading-tight" style={{ color: accent }}>{previewTitle}</h3>
                  <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{previewNote}</p>
                  {items.length > 0 && (
                    <p className="text-xs text-neutral-500 pt-2 border-t border-white/10">
                      {items.length} body{items.length === 1 ? '' : 'ies'} in orbit · primary {primary?.name}
                    </p>
                  )}
                </div>
              </motion.div>
              <p className="text-xs text-neutral-500">The published link carries polished Open Graph / Discord embeds automatically. Notes travel in the caption.</p>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4 max-w-2xl mx-auto"
            >
              <p className="text-sm text-neutral-400">Orbit ready. Discord embeds ship automatically on this link.</p>
              <div className="flex items-center gap-2 bg-black/40 rounded-xl px-3 py-2 text-xs font-mono break-all">
                {result.embed}
              </div>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(result.embed)}
                  className="flex-1 py-2 bg-white/10 rounded-full text-xs"
                >
                  Copy Link
                </button>
                <a href={result.embed} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#BF5AF2] text-black text-center rounded-full text-xs">
                  Open
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
