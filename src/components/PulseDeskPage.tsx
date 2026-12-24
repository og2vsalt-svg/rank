import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, AlertTriangle, Clock, File } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import { useVault } from './VaultContext';

type PulseItem = {
  id: string;
  file: File;
  note: string;
  time: string;
};

export default function PulseDeskPage() {
  const { addFiles } = useVault();
  const [items, setItems] = useState<PulseItem[]>([]);
  const [title, setTitle] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files);
    if (!list.length) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next = list.map(f => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file: f,
      note: '',
      time: now,
    }));
    setItems(prev => [...next, ...prev]);
    const big = list.find(f => f.size > 40 * 1024 * 1024);
    if (big) setWarn('Large file detected. Encoding and upload may feel slower. No hard limit.');
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const list = Array.from(e.target.files);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next = list.map(f => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file: f,
      note: '',
      time: now,
    }));
    setItems(prev => [...next, ...prev]);
    const big = list.find(f => f.size > 40 * 1024 * 1024);
    if (big) setWarn('Large file detected. Encoding and upload may feel slower. No hard limit.');
  };

  const updateNote = (id: string, note: string) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, note } : it));
  };

  const remove = (id: string) => setItems(prev => prev.filter(it => it.id !== id));

  const primary = items[0]?.file;
  const previewTitle = title || primary?.name || 'Pulse sequence';
  const previewNote = items.map(it => `${it.time} · ${it.note || it.file.name}`).join('\n') || 'A quiet pulse of files from rankvault.';

  const publish = async () => {
    if (!items.length) return;
    setPublishing(true);
    try {
      const files = items.map(it => it.file);
      await addFiles(files as any);
      const caption = items.map(it => `${it.time} · ${it.note || it.file.name}`).join('\n');
      const res = await publishLocalFile(primary, {
        cardTitle: title || primary.name,
        caption: caption || 'Pulse desk sequence',
        color: '#0A84FF',
        meta: {
          sequence: items.map(it => ({ name: it.file.name, note: it.note, time: it.time, size: it.file.size })),
          kind: 'pulse',
        },
      });
      if (res.ok && res.id && res.embed) {
        setResult({ id: res.id, embed: res.embed, warn: res.warn });
        setItems([]);
        setTitle('');
      } else {
        alert(res.error || 'Publish failed');
      }
    } finally {
      setPublishing(false);
    }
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
          <p className="text-xs tracking-[0.2em] text-[#0A84FF] uppercase">Pulse Desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Drop in sequence</h1>
          <p className="text-neutral-400 text-lg">Files arrive as a soft pulse. Add quiet notes beside each. Publish the timeline. Soft size warnings only.</p>
        </motion.div>

        <motion.div
          onDragOver={e => e.preventDefault()}
          onDrop={onDrop}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="relative glass rounded-3xl border border-white/10 p-10 text-center cursor-pointer hover:border-[#0A84FF]/40 transition-colors"
          onClick={() => document.getElementById('pulse-file')?.click()}
        >
          <Upload className="w-10 h-10 mx-auto mb-4 text-[#0A84FF]" />
          <p className="text-lg">Drop files or click to browse</p>
          <p className="text-sm text-neutral-500 mt-1">They stack as a timeline. No hard limits.</p>
          <input id="pulse-file" type="file" multiple className="hidden" onChange={onFile} />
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

        <AnimatePresence>
          {items.length > 0 && (
            <div className="space-y-4 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
              {items.map((it, i) => (
                <motion.div
                  key={it.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.03 }}
                  className="relative pl-12"
                >
                  <div className="absolute left-3.5 top-4 w-3 h-3 rounded-full bg-[#0A84FF] shadow-[0_0_12px_#0A84FF]" />
                  <div className="glass rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <Clock className="w-4 h-4 text-neutral-500" />
                      <span className="text-neutral-400">{it.time}</span>
                      <File className="w-4 h-4 ml-2" />
                      <p className="truncate flex-1">{it.file.name}</p>
                      <span className="text-xs text-neutral-500">{(it.file.size / 1024 / 1024).toFixed(1)} MB</span>
                      <button onClick={() => remove(it.id)} className="text-neutral-500 hover:text-white text-xs">×</button>
                    </div>
                    <input
                      value={it.note}
                      onChange={e => updateNote(it.id, e.target.value)}
                      placeholder="Quiet note for this pulse"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#0A84FF]/50"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>

        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Sequence title"
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50"
        />

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!items.length || publishing}
          onClick={publish}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          {publishing ? 'Publishing…' : 'Publish pulse & generate embed'}
        </motion.button>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            Live Discord embed preview
          </div>
          <motion.div
            layout
            className="glass rounded-3xl overflow-hidden border border-white/10 border-t-4 border-t-[#0A84FF]"
          >
            <div className="p-5 space-y-3">
              <p className="text-xs text-neutral-500">rankvault · pulse</p>
              <h3 className="text-lg font-semibold leading-tight text-[#0A84FF]">{previewTitle}</h3>
              <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{previewNote}</p>
              {items.length > 0 && (
                <p className="text-xs text-neutral-500 pt-2 border-t border-white/10">
                  {items.length} pulse{items.length === 1 ? '' : 's'}
                </p>
              )}
            </div>
          </motion.div>
          <p className="text-xs text-neutral-500">The published link carries polished Open Graph / Discord embeds automatically.</p>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4 max-w-2xl mx-auto"
            >
              <p className="text-sm text-neutral-400">Pulse ready. Discord embeds ship automatically on this link.</p>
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
                <a href={result.embed} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#0A84FF] text-center rounded-full text-xs">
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
