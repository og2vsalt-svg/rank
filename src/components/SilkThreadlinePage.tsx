import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface ThreadItem {
  id: string;
  kind: 'file' | 'note';
  file?: File;
  note?: string;
  caption?: string;
}

export default function SilkThreadlinePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<ThreadItem[]>([]);
  const [title, setTitle] = useState('');
  const [sharedCaption, setSharedCaption] = useState('');
  const [color, setColor] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ links?: string[]; error?: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const addFile = useCallback((f: File) => {
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), kind: 'file', file: f, caption: '' },
    ]);
  }, []);

  const addNote = () => {
    if (!noteDraft.trim()) return;
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), kind: 'note', note: noteDraft.trim() },
    ]);
    setNoteDraft('');
  };

  const updateCaption = (id: string, caption: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, caption } : it)));
  };

  const remove = (id: string) => setItems((prev) => prev.filter((it) => it.id !== id));

  const publish = async () => {
    if (busy || items.length === 0) return;
    setBusy(true);
    setResult(null);
    const links: string[] = [];
    try {
      for (const item of items) {
        if (item.kind === 'file' && item.file) {
          const res = await publishLocalFile(item.file, {
            caption: item.caption || sharedCaption || undefined,
            color,
            cardTitle: title.trim() || item.file.name,
            meta: { desk: 'silkthreadline', thread: true },
          });
          if (res.ok && res.id) links.push(shareUrls(res.id).app);
        } else if (item.kind === 'note' && item.note) {
          // notes are published as lightweight text shares via the same path when a tiny text blob is used
          const blob = new Blob([item.note], { type: 'text/plain' });
          const file = new File([blob], `${(title || 'note').slice(0, 24)}.txt`, { type: 'text/plain' });
          const res = await publishLocalFile(file, {
            caption: item.note,
            color,
            cardTitle: title.trim() || 'Thread note',
            meta: { desk: 'silkthreadline', kind: 'note' },
          });
          if (res.ok && res.id) links.push(shareUrls(res.id).app);
        }
      }
      if (links.length) setResult({ links });
      else setResult({ error: 'Nothing published.' });
    } catch (e: any) {
      setResult({ error: e.message });
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#64D2FF] mb-2">Silk Threadline</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Thread a share.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop files or write short notes. They stack into a quiet vertical thread. Each piece publishes as its own Discord-ready link under a shared title and accent. Soft size warnings only.
          </p>

          <div className="space-y-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared thread title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <textarea
              value={sharedCaption}
              onChange={(e) => setSharedCaption(e.target.value)}
              placeholder="Optional shared caption"
              rows={2}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none"
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-neutral-400">Accent</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
              />
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <button
              onClick={() => inputRef.current?.click()}
              className="px-4 py-2.5 rounded-full bg-white/10 text-sm text-white hover:bg-white/15 transition"
            >
              Add file
            </button>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              multiple
              onChange={(e) => {
                Array.from(e.target.files || []).forEach(addFile);
                e.target.value = '';
              }}
            />
          </div>

          <div className="flex gap-2 mb-6">
            <input
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addNote()}
              placeholder="Write a short note, then press enter"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
            <button
              onClick={addNote}
              className="px-4 py-2.5 rounded-full bg-[#64D2FF]/20 text-[#64D2FF] text-sm hover:bg-[#64D2FF]/30 transition"
            >
              Add
            </button>
          </div>

          <AnimatePresence>
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                className="glass rounded-2xl p-4 mb-3 border border-white/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral-500 mb-1">{item.kind === 'file' ? 'File' : 'Note'} · {i + 1}</p>
                    {item.kind === 'file' && item.file && (
                      <p className="text-sm text-white truncate">{item.file.name}</p>
                    )}
                    {item.kind === 'note' && <p className="text-sm text-white">{item.note}</p>}
                    {item.kind === 'file' && (
                      <input
                        value={item.caption || ''}
                        onChange={(e) => updateCaption(item.id, e.target.value)}
                        placeholder="Per-item caption"
                        className="mt-2 w-full bg-transparent border-b border-white/10 text-sm text-neutral-300 placeholder:text-neutral-600 focus:outline-none focus:border-white/30 py-1"
                      />
                    )}
                  </div>
                  <button onClick={() => remove(item.id)} className="text-neutral-500 hover:text-white text-xs">Remove</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || items.length === 0}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#64D2FF] text-black mt-4"
          >
            {busy ? 'Threading…' : items.length ? `Publish ${items.length} piece${items.length > 1 ? 's' : ''}` : 'Add something first'}
          </motion.button>

          {result?.links && result.links.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-2">
              <p className="text-sm text-neutral-400">Thread ready</p>
              {result.links.map((link) => (
                <button key={link} onClick={() => navigate('share', link.split('/').pop() || '')} className="block text-[#64D2FF] text-sm break-all text-left">{link}</button>
              ))}
            </motion.div>
          )}
          {result?.error && <p className="text-sm text-red-400 mt-4">{result.error}</p>}
        </motion.div>
      </div>
    </div>
  );
}
