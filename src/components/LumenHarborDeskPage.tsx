import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';

interface Share {
  id: string;
  name: string;
  caption?: string;
  size: number;
  created_at: string;
  meta?: { accent?: string; warn?: string };
}

export default function LumenHarborDeskPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [note, setNote] = useState('');
  const [shares, setShares] = useState<Share[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const loadShares = useCallback(async () => {
    try {
      const res = await fetch('/api/lumenharbor');
      if (res.ok) {
        const data = await res.json();
        setShares(Array.isArray(data.shares) ? data.shares : []);
      }
    } catch {
      /* quiet */
    }
  }, []);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 12));
  }

  function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files)].slice(0, 12));
    }
  }

  async function publish() {
    if (!files.length) {
      setNote('Drop a local file first.');
      return;
    }
    setUploading(true);
    setNote('');
    try {
      for (const file of files) {
        const dataUrl = await fileToDataUrl(file);
        const res = await fetch('/api/lumenharbor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dataUrl,
            name: file.name,
            type: file.type,
            caption: caption.trim() || null,
            accent,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'upload quieted');
        if (data.warn) setNote(data.warn);
      }
      setFiles([]);
      setCaption('');
      setNote('Harbor received the drop. Links are live.');
      loadShares();
    } catch (err: any) {
      setNote(err.message || 'Network quiet for a moment.');
    } finally {
      setUploading(false);
    }
  }

  function pretty(n: number) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white">
      <div className="max-w-3xl mx-auto px-6 pt-24 pb-20">
        <motion.button
          whileHover={{ x: -4 }}
          onClick={() => navigate('')}
          className="text-sm text-neutral-500 hover:text-white mb-8 inline-flex items-center gap-2"
        >
          ← back
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        >
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase mb-2">lumen harbor</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3">Quiet harbor desk.</h1>
          <p className="text-neutral-400 mb-10 max-w-xl">
            Drop local files into a refined central harbor. Shared caption, living accent, soft size warnings only — never hard limits. Every share ships with polished Discord embeds and lands in the public database.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={`glass rounded-3xl p-8 mb-6 border-2 border-dashed transition-colors ${dragOver ? 'border-[#0A84FF]/60 bg-[#0A84FF]/5' : 'border-white/10'}`}
          >
            <div className="text-center">
              <p className="text-neutral-400 mb-4">Drag files here or</p>
              <label className="inline-block px-5 py-2.5 bg-white/10 hover:bg-white/15 rounded-full text-sm cursor-pointer transition">
                choose local files
                <input type="file" multiple className="hidden" onChange={onSelect} />
              </label>
            </div>

            {files.length > 0 && (
              <div className="mt-6 space-y-2">
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between text-sm bg-white/5 rounded-2xl px-4 py-3"
                  >
                    <span className="truncate max-w-[70%]"
                      title={f.name}
                    >
                      {f.name}
                    </span>
                    <span className="text-neutral-500">{pretty(f.size)}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="glass rounded-3xl p-6 mb-10 space-y-4 backdrop-blur-xl bg-white/5 border border-white/10">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="shared caption (optional)"
              className="w-full bg-transparent outline-none placeholder:text-neutral-600"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-8 h-8 rounded-full border-0 cursor-pointer"
                  title="living accent"
                />
                <span className="text-xs text-neutral-500">living accent</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={publish}
                disabled={uploading || !files.length}
                className="px-6 py-2.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-50"
              >
                {uploading ? 'settling…' : 'publish to harbor'}
              </motion.button>
            </div>
            {note && <p className="text-xs text-neutral-500">{note}</p>}
          </div>

          <h2 className="text-sm tracking-widest text-neutral-500 uppercase mb-4">recent harbor shares</h2>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {shares.map((s, i) => (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ delay: Math.min(i * 0.03, 0.4), type: 'spring', stiffness: 140, damping: 18 }}
                  className="glass rounded-2xl p-5 backdrop-blur-xl bg-white/5 border border-white/10 flex items-center justify-between gap-4"
                  style={{ borderLeft: `3px solid ${s.meta?.accent || '#0A84FF'}` }}
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{s.name}</p>
                    {s.caption && <p className="text-sm text-neutral-400 truncate">{s.caption}</p>}
                    <p className="text-xs text-neutral-600 mt-1">
                      {pretty(s.size)} · {new Date(s.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <a
                    href={`/s/${s.id}`}
                    className="text-xs text-[#0A84FF] hover:underline whitespace-nowrap"
                    target="_blank"
                    rel="noreferrer"
                  >
                    open link
                  </a>
                </motion.div>
              ))}
            </AnimatePresence>
            {shares.length === 0 && (
              <p className="text-center text-neutral-600 text-sm py-12">Harbor is quiet. Drop the first file.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
