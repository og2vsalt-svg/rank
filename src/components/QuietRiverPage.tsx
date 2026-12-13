import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Upload, Share2, AlertTriangle, Image as ImageIcon, FileText, Music, Video, File, X, GripVertical } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import { useVault } from './VaultContext';

type RiverItem = {
  id: string;
  file: File;
  note: string;
  preview?: string;
};

export default function QuietRiverPage() {
  const { addFiles } = useVault();
  const [items, setItems] = useState<RiverItem[]>([]);
  const [title, setTitle] = useState('');
  const [riverNote, setRiverNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const placeItems = (files: File[]) => {
    const next: RiverItem[] = files.map((f) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (f.type.startsWith('image/')) {
        preview = URL.createObjectURL(f);
      }
      return { id, file: f, note: '', preview };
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
  }, []);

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
  const previewTitle = title || primary?.name || 'Untitled river';
  const previewNote = riverNote || items.map(it => it.note).filter(Boolean).join(' · ') || 'A quiet river from rankvault.';

  const publish = async () => {
    if (!items.length) return;
    setPublishing(true);
    try {
      const files = items.map(it => it.file);
      await addFiles(files as any);
      const caption = [
        riverNote,
        ...items.map((it, i) => it.note ? `${i + 1}. ${it.note}` : null).filter(Boolean),
      ].filter(Boolean).join('\n');
      const res = await publishLocalFile(primary, {
        cardTitle: title || primary.name,
        caption: caption || 'Quiet river sequence',
        color: accent,
        meta: {
          river: items.map(it => ({ name: it.file.name, note: it.note, size: it.file.size })),
          kind: 'river',
          order: items.map(it => it.id),
        },
      });
      if (res.ok && res.id && res.embed) {
        setResult({ id: res.id, embed: res.embed, warn: res.warn });
        items.forEach(it => it.preview && URL.revokeObjectURL(it.preview));
        setItems([]);
        setTitle('');
        setRiverNote('');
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

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="text-center space-y-3"
        >
          <p className="text-xs tracking-[0.2em] text-[#5AC8FA] uppercase">Quiet River</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Flow downstream</h1>
          <p className="text-neutral-400 text-lg">Drop local files. They settle into a living vertical current of frosted glass cards you can gently reorder with soft Apple-style springs. Add quiet notes, then publish. Soft size warnings only.</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              onDragOver={e => e.preventDefault()}
              onDrop={onDrop}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              className="relative glass rounded-3xl border border-white/10 p-8 text-center cursor-pointer hover:border-[#5AC8FA]/40 transition-colors min-h-[160px]"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-10 h-10 mx-auto mb-4 text-[#5AC8FA]" />
              <p className="text-lg">Drop files or click to browse</p>
              <p className="text-sm text-neutral-500 mt-1">They form a quiet river. Drag to reorder. No hard limits.</p>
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

            <Reorder.Group
              axis="y"
              values={items}
              onReorder={setItems}
              className="space-y-3"
            >
              <AnimatePresence>
                {items.map((it) => (
                  <Reorder.Item
                    key={it.id}
                    value={it}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                    className="glass rounded-2xl overflow-hidden border border-white/10 relative group cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-center gap-4 p-3">
                      <GripVertical className="w-4 h-4 text-white/40 shrink-0" />
                      <div className="w-14 h-14 bg-white/5 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                        {it.preview ? (
                          <img src={it.preview} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-[#5AC8FA]">{iconFor(it.file.type)}</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{it.file.name}</p>
                        <input
                          value={it.note}
                          onChange={e => updateNote(it.id, e.target.value)}
                          placeholder="Quiet note"
                          className="w-full bg-transparent text-xs text-neutral-400 focus:outline-none placeholder:text-neutral-600 mt-0.5"
                          onPointerDown={e => e.stopPropagation()}
                        />
                      </div>
                      <button
                        onClick={() => remove(it.id)}
                        className="opacity-0 group-hover:opacity-100 bg-black/70 rounded-full p-1 text-xs transition shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </Reorder.Item>
                ))}
              </AnimatePresence>
            </Reorder.Group>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="River title"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/50"
              />
              <textarea
                value={riverNote}
                onChange={e => setRiverNote(e.target.value)}
                placeholder="Overall quiet note for the embed"
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/50 resize-none"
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
              className="w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              {publishing ? 'Publishing…' : 'Publish river & generate embed'}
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
                  <p className="text-xs text-neutral-500">rankvault · river</p>
                  <h3 className="text-lg font-semibold leading-tight" style={{ color: accent }}>{previewTitle}</h3>
                  <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{previewNote}</p>
                  {items.length > 0 && (
                    <p className="text-xs text-neutral-500 pt-2 border-t border-white/10">
                      {items.length} current{items.length === 1 ? '' : 's'} · primary {primary?.name}
                    </p>
                  )}
                </div>
              </motion.div>
              <p className="text-xs text-neutral-500">The published link carries polished Open Graph / Discord embeds automatically. Order and notes travel in the caption.</p>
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
              <p className="text-sm text-neutral-400">River ready. Discord embeds ship automatically on this link.</p>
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
                <a href={result.embed} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#5AC8FA] text-black text-center rounded-full text-xs">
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
