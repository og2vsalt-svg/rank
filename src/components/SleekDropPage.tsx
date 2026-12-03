import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function SleekDropPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 20));
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 20));
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: file.name,
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: file.name, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) listPublicShares(6).then(setRecent).catch(() => {});
  };

  return (
    <div className="min-h-screen mesh text-white">
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="mb-10"
        >
          <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white mb-6">
            ← home
          </button>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">Sleek Drop</h1>
          <p className="mt-3 text-neutral-400 max-w-2xl">
            A refined multi-file drop surface. Soft size warnings only. Every share ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-8">
          <div className="space-y-6">
            <motion.div
              animate={{ scale: dragging ? 1.015 : 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`glass rounded-3xl p-12 text-center cursor-pointer ${dragging ? 'border-[#0A84FF]/50 bg-white/[0.08]' : ''}`}
              onClick={() => inputRef.current?.click()}
            >
              <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
              <div className="text-6xl mb-4 opacity-50">↑</div>
              <p className="text-xl font-medium">Drop files here</p>
              <p className="text-sm text-neutral-500 mt-2">or click · soft size notes only</p>
            </motion.div>

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                  {files.map((f, i) => (
                    <motion.div
                      key={`${f.name}-${i}`}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="glass rounded-2xl px-4 py-3 flex items-center justify-between text-sm"
                    >
                      <span className="truncate max-w-[65%]">{f.name}</span>
                      <div className="flex items-center gap-3 text-neutral-500">
                        <span>{(f.size / (1024 * 1024)).toFixed(1)} MB</span>
                        <button onClick={() => removeFile(i)} className="hover:text-white text-lg leading-none">×</button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="glass rounded-3xl p-6 space-y-5">
              <div>
                <label className="text-xs text-neutral-500 uppercase tracking-wider">shared caption</label>
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="optional quiet note for all files"
                  className="mt-2 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/40"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="text-xs text-neutral-500 uppercase tracking-wider">accent</label>
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-11 h-11 rounded-full border border-white/20 cursor-pointer" />
                <span className="text-sm text-neutral-400">{accent}</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={busy || !files.length}
                onClick={publish}
                className="w-full py-3.5 bg-[#0A84FF] rounded-full text-sm font-medium disabled:opacity-40"
              >
                {busy ? 'publishing…' : `publish ${files.length || ''} file${files.length === 1 ? '' : 's'}`}
              </motion.button>
              {error && <p className="text-sm text-red-400">{error}</p>}
            </div>

            <AnimatePresence>
              {results.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <h3 className="text-sm text-neutral-400">ready shares</h3>
                  {results.map((r) => (
                    <div key={r.id} className="glass rounded-2xl p-4 text-sm">
                      <div className="font-medium truncate">{r.name}</div>
                      {r.warn && <div className="text-xs text-amber-400 mt-1">{r.warn}</div>}
                      <div className="mt-3 flex gap-3">
                        <a href={r.embed} target="_blank" rel="noreferrer" className="text-[#0A84FF] hover:underline">open share</a>
                        <button onClick={() => navigator.clipboard.writeText(r.embed)} className="text-neutral-400 hover:text-white">copy link</button>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <aside>
            <h3 className="text-sm text-neutral-400 mb-4">recent arrivals</h3>
            <div className="space-y-3">
              {recent.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -2 }}
                  className="glass rounded-2xl p-4 text-sm cursor-pointer"
                  onClick={() => navigate('share', item.id)}
                >
                  <div className="font-medium truncate">{item.name || 'untitled'}</div>
                  <div className="text-xs text-neutral-500 mt-1">{item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}</div>
                </motion.div>
              ))}
              {recent.length === 0 && <p className="text-sm text-neutral-600">quiet for now</p>}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
