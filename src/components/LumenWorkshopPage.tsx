import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type Item = { id: string; file: File; note: string; preview?: string };

export default function LumenWorkshopPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('Quiet Workshop');
  const [accent, setAccent] = useState('#0A84FF');
  const [sharedNote, setSharedNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link: string; name: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next: Item[] = [];
    let big = false;
    for (const f of Array.from(list)) {
      if (f.size > 40 * 1024 * 1024) big = true;
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const item: Item = { id, file: f, note: '' };
      if (f.type.startsWith('image/')) item.preview = URL.createObjectURL(f);
      next.push(item);
    }
    setWarn(big ? 'Some files are large — may feel slow while settling. No hard limits.' : null);
    setItems((prev) => [...prev, ...next]);
  }, []);

  const publishAll = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    setResults([]);
    const links: { link: string; name: string }[] = [];
    for (const item of items) {
      const caption = [sharedNote, item.note].filter(Boolean).join(' · ') || title;
      const res = await publishLocalFile(item.file, {
        caption,
        color: accent,
        cardTitle: item.file.name,
        meta: { desk: 'workshop', sharedTitle: title, itemNote: item.note },
      });
      if (res.ok && res.embed) links.push({ link: res.embed, name: item.file.name });
    }
    setResults(links);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Workshop</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3">Shape a quiet collection.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop several local files. Attach a short note to each. Reorder freely. Set a shared title and accent, then publish. Every file becomes its own polished share with a professional Discord embed. Soft size warnings only. Apple-style springs on frosted glass. All prior desks remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/12 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300">Drop files or click to add</p>
            <p className="text-neutral-500 text-sm mt-1">multiple welcome</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4">{warn}</p>}

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white mb-3 focus:outline-none focus:border-white/30"
          />
          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Shared note (optional)"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white mb-4 focus:outline-none focus:border-white/30 resize-none"
          />
          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-sm text-neutral-500">Accent</span>
          </div>

          <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-3 mb-6">
            {items.map((item) => (
              <Reorder.Item key={item.id} value={item} className="glass rounded-2xl p-4 flex gap-4 items-start cursor-grab active:cursor-grabbing">
                {item.preview && <img src={item.preview} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{item.file.name}</p>
                  <p className="text-xs text-neutral-500 mb-2">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                    placeholder="Quiet note for this piece"
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
                <button onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))} className="text-neutral-500 hover:text-red-400 text-xs">remove</button>
              </Reorder.Item>
            ))}
          </Reorder.Group>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publishAll}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling collection…' : items.length ? `Publish ${items.length} piece${items.length > 1 ? 's' : ''}` : 'Add files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                <p className="text-sm text-neutral-300">Collection ready — Discord embeds on every link</p>
                {results.map((r) => (
                  <div key={r.link} className="glass rounded-2xl p-3">
                    <p className="text-xs text-neutral-500 truncate">{r.name}</p>
                    <a href={r.link} target="_blank" rel="noreferrer" className="text-sm text-blue-400 break-all">{r.link}</a>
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
