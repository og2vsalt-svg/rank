import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

type AtelierItem = {
  id: string;
  file: File;
  note: string;
  thumb?: string;
  publishedId?: string;
  busy?: boolean;
  error?: string;
};

export default function AppleLumenAtelierPage() {
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [items, setItems] = useState<AtelierItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [globalWarn, setGlobalWarn] = useState<string | null>(null);
  const [links, setLinks] = useState<string[]>([]);
  const [busyAll, setBusyAll] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0) + items.reduce((s, i) => s + i.file.size, 0);
    setGlobalWarn(total > 48_000_000 ? 'Large atelier — may settle more slowly. No hard limits.' : null);
    const next: AtelierItem[] = arr.map((file) => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      return { id, file, note: '', thumb };
    });
    setItems((p) => [...p, ...next]);
  }, [items]);

  const publishAll = async () => {
    if ((!title.trim() && !items.length) || busyAll) return;
    setBusyAll(true);
    const newLinks: string[] = [];
    try {
      if (title.trim()) {
        const noteFile = new File([title], 'atelier-title.txt', { type: 'text/plain' });
        const res = await publishLocalFile(noteFile, {
          caption: title,
          color: accent,
          cardTitle: title,
          meta: { desk: 'applelumenatelier', type: 'title' },
        });
        if (res.ok && res.id) newLinks.push(shareUrls(res.id).app);
      }
      for (const item of items) {
        const res = await publishLocalFile(item.file, {
          caption: item.note || title || item.file.name,
          color: accent,
          cardTitle: item.file.name,
          meta: { desk: 'applelumenatelier', type: 'piece' },
        });
        if (res.ok && res.id) {
          newLinks.push(shareUrls(res.id).app);
          setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, publishedId: res.id } : i));
        }
      }
      setLinks(newLinks);
    } catch (e) {
      console.error(e);
    }
    setBusyAll(false);
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
      }}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none" style={{ background: `${accent}15` }} />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Apple Lumen Atelier</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Compose a quiet collection.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Arrange local files into a refined atelier collection. Shared title and living accent. Soft size warnings only — never hard limits. Each piece publishes separately with polished Discord embeds. Sleek Apple spring animations throughout.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Collection title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/20 transition"
            />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-14 h-14 rounded-2xl border border-white/10 bg-black/30 cursor-pointer"
              title="Living accent"
            />
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-10 text-center mb-6 cursor-pointer transition ${dragging ? 'border-white/30 bg-white/5' : 'border-white/10 hover:border-white/20 bg-black/20'}`}
          >
            <p className="text-neutral-300 text-[15px] mb-1">Drop local files or click to add</p>
            <p className="text-neutral-500 text-[13px]">Images, documents, anything. Soft warnings for large drops.</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
          </div>

          {globalWarn && <p className="text-amber-400/90 text-[13px] mb-4 text-center">{globalWarn}</p>}

          <div className="grid gap-4 mb-8">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: idx * 0.03 }}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-black/30 border border-white/5"
                >
                  {item.thumb ? (
                    <img src={item.thumb} alt="" className="w-12 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-neutral-500 text-xs">file</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-[14.5px] truncate">{item.file.name}</p>
                    <p className="text-neutral-500 text-[12px]">{pretty(item.file.size)}</p>
                    <input
                      value={item.note}
                      onChange={(e) => setItems((p) => p.map((i) => i.id === item.id ? { ...i, note: e.target.value } : i))}
                      placeholder="Optional note for this piece"
                      className="mt-2 w-full bg-transparent border-b border-white/10 text-[13px] text-neutral-300 placeholder:text-neutral-600 focus:outline-none focus:border-white/30 py-1"
                    />
                  </div>
                  {item.publishedId && <span className="text-emerald-400 text-[12px]">published</span>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <button
            onClick={publishAll}
            disabled={busyAll || (!title.trim() && !items.length)}
            className="w-full py-4 rounded-2xl font-medium text-[15px] text-white transition disabled:opacity-40"
            style={{ background: accent }}
          >
            {busyAll ? 'Publishing…' : 'Publish collection'}
          </button>

          {links.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-2">
              <p className="text-[13px] text-neutral-400 mb-2">Share links (Discord-ready embeds):</p>
              {links.map((l) => (
                <div key={l} className="flex items-center gap-2 text-[13px]">
                  <code className="flex-1 truncate bg-black/40 px-3 py-2 rounded-xl text-neutral-300">{l}</code>
                  <button onClick={() => navigator.clipboard.writeText(l)} className="text-neutral-400 hover:text-white">copy</button>
                </div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
