import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

interface PlacedFile {
  file: File;
  x: number;
  y: number;
  note: string;
  id: string;
}

export default function QuietLumenConstellationPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState<PlacedFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [title, setTitle] = useState('quiet constellation');
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 40 * 1024 * 1024 ? 'Chunky constellation. May feel slow while settling — never refused.' : '');
    const newOnes: PlacedFile[] = arr.map((f, i) => ({
      file: f,
      x: 20 + (i % 5) * 18 + Math.random() * 8,
      y: 15 + Math.floor(i / 5) * 22 + Math.random() * 6,
      note: '',
      id: crypto.randomUUID(),
    }));
    setPlaced((p) => [...p, ...newOnes]);
  };

  const updateNote = (id: string, note: string) => {
    setPlaced((p) => p.map((item) => item.id === id ? { ...item, note } : item));
  };

  const remove = (id: string) => setPlaced((p) => p.filter((item) => item.id !== id));

  const process = async () => {
    if (!placed.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string}[] = [];
    try {
      const files = placed.map((p) => p.file);
      await addFiles(files, 'constellation');
      for (const item of placed.slice(0, 8)) {
        const caption = item.note || item.file.name;
        const res = await publishLocalFile(item.file, { caption: `${title} — ${caption}`, author: 'constellation' });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: item.file.name, url: u.embed });
        }
      }
      setLinks(newLinks);
      if (newLinks[0]) try { await navigator.clipboard.writeText(newLinks[0].url); } catch {}
    } catch (e: any) {
      setWarning(e?.message || 'settling issue');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
          <p className="text-[#0a84ff] text-sm font-medium mb-3 tracking-wide">quiet lumen constellation</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">Stars that hold files.</h1>
          <p className="text-neutral-400 text-lg mb-8">Drop local files into a living constellation of frosted glass cards. Drag them into any arrangement. Shared title, per-star quiet notes. Soft size warnings only. Polished Discord embeds on every link.</p>
        </motion.div>

        <div
          ref={canvasRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="relative glass rounded-3xl min-h-[420px] mb-5 overflow-hidden apple-card cursor-pointer"
          onClick={() => !draggingId && fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          {placed.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
              <div>
                <div className="text-5xl mb-3 opacity-50">✦</div>
                <p className="text-white font-medium">Drop files to plant stars</p>
                <p className="text-sm text-neutral-500 mt-1">Drag cards freely once placed</p>
              </div>
            </div>
          )}
          <AnimatePresence>
            {placed.map((item) => (
              <motion.div
                key={item.id}
                drag
                dragMomentum={false}
                dragElastic={0.08}
                initial={{ opacity: 0, scale: 0.6, y: 20 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                className="absolute w-36 glass rounded-2xl p-3 cursor-grab active:cursor-grabbing select-none"
                onDragStart={() => setDraggingId(item.id)}
                onDragEnd={() => setDraggingId(null)}
              >
                <div className="text-[10px] text-neutral-400 truncate mb-1">{item.file.name}</div>
                <div className="text-[9px] text-neutral-500">{(item.file.size / 1024).toFixed(0)} KB</div>
                <input
                  value={item.note}
                  onChange={(e) => updateNote(item.id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="quiet note"
                  className="mt-2 w-full bg-transparent text-[10px] text-white outline-none placeholder:text-neutral-600"
                />
                <button
                  onClick={(e) => { e.stopPropagation(); remove(item.id); }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-black/60 text-[10px] text-neutral-400 grid place-items-center hover:text-white"
                >
                  ×
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="constellation title"
          className="w-full mb-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0a84ff]/50"
        />

        {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}

        <div className="flex justify-center gap-3 mb-8">
          <button onClick={process} disabled={!placed.length || busy} className="px-6 py-3 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition">
            {busy ? 'settling…' : 'publish constellation'}
          </button>
          <button onClick={() => navigate('vault')} className="px-6 py-3 rounded-full glass">vault</button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {links.map((l) => (
                <div key={l.url} className="glass rounded-2xl p-4">
                  <p className="text-sm text-white truncate mb-1">{l.name}</p>
                  <code className="text-xs text-[#0a84ff] break-all">{l.url}</code>
                </div>
              ))}
              <p className="text-xs text-neutral-500 text-center">first link copied · Discord embeds ready</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
