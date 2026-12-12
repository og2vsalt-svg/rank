import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

function formatBytes(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  if (n < 1024 * 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + ' MB';
  return (n / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

export default function QuietLumenAtelierPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; name: string; embed: string; warn?: string | null; preview?: string }[]>([]);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const [drag, setDrag] = useState(false);

  const loadRecent = useCallback(async () => {
    const list = await listPublicShares(12);
    setRecent(list);
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 16));
  };

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const next: typeof results = [];
    for (const file of files) {
      const warn = file.size > 30 * 1024 * 1024 ? 'large piece — may settle more slowly' : null;
      const res = await publishLocalFile(file, {
        caption: notes[file.name] || caption || undefined,
        color: '#64D2FF',
        cardTitle: caption || file.name,
      });
      if (res.ok && res.id && res.embed) {
        const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
        next.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn || warn, preview });
      }
    }
    setResults(next);
    setFiles([]);
    setNotes({});
    setCaption('');
    setBusy(false);
    loadRecent();
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="text-center mb-12"
        >
          <p className="text-[#64D2FF] text-sm font-medium tracking-wide mb-3">quiet lumen atelier</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">studio of living pieces</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">
            Drop local files into a quiet atelier. Arrange them as frosted glass cards that spring gently into place. Add quiet notes. Publish to the shared database with polished Discord embeds. Soft size warnings only. No hard limits.
          </p>
        </motion.div>

        <motion.div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          animate={{ scale: drag ? 1.015 : 1, borderColor: drag ? '#64D2FF' : 'rgba(255,255,255,0.08)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="glass rounded-3xl p-8 mb-8 border-2 border-dashed"
        >
          <div className="text-center py-6">
            <p className="text-neutral-300 mb-2">drop pieces here</p>
            <p className="text-xs text-neutral-500">any files · large drops warned, never refused</p>
            <input
              type="file"
              multiple
              className="hidden"
              id="atelier-input"
              onChange={(e) => {
                const selected = Array.from(e.target.files || []);
                if (selected.length) setFiles((prev) => [...prev, ...selected].slice(0, 16));
              }}
            />
            <label htmlFor="atelier-input" className="mt-4 inline-block px-5 py-2 rounded-full bg-white/10 text-sm cursor-pointer hover:bg-white/15 transition">
              choose files
            </label>
          </div>

          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 space-y-3">
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className="glass rounded-2xl p-4 flex gap-4 items-start"
                  >
                    {f.type.startsWith('image/') && (
                      <img src={URL.createObjectURL(f)} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{f.name}</p>
                      <p className="text-xs text-neutral-500">{formatBytes(f.size)}</p>
                      <input
                        value={notes[f.name] || ''}
                        onChange={(e) => setNotes((prev) => ({ ...prev, [f.name]: e.target.value }))}
                        placeholder="quiet note for this piece"
                        className="mt-2 w-full px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs outline-none focus:border-[#64D2FF]/40"
                      />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="optional shared title for the atelier"
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#64D2FF]/40"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            disabled={!files.length || busy}
            onClick={publish}
            className="mt-4 w-full py-3 rounded-2xl bg-white text-black text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? 'settling into the atelier…' : `publish ${files.length || ''} piece${files.length === 1 ? '' : 's'}`}
          </motion.button>
        </motion.div>

        {results.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }} className="glass rounded-3xl p-6 mb-10">
            <p className="text-sm text-[#64D2FF] mb-4">atelier links</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {results.map((r) => (
                <div key={r.id} className="bg-white/5 rounded-2xl overflow-hidden">
                  {r.preview && <img src={r.preview} alt="" className="w-full aspect-video object-cover" />}
                  <div className="p-4">
                    <p className="text-sm truncate">{r.name}</p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => navigator.clipboard.writeText(r.embed)}
                        className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15"
                      >
                        copy discord link
                      </button>
                      <button onClick={() => navigate('share', r.id)} className="text-xs px-3 py-1.5 rounded-full bg-white/5">
                        open
                      </button>
                    </div>
                    {r.warn && <p className="text-xs text-amber-400/80 mt-1">{r.warn}</p>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold tracking-tight">recent pieces</h2>
            <button onClick={loadRecent} className="text-xs text-neutral-500 hover:text-neutral-300">refresh</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {recent.map((item) => (
              <motion.button
                key={item.id}
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                onClick={() => navigate('share', item.id)}
                className="aspect-square rounded-2xl overflow-hidden bg-white/5 relative group glass"
              >
                {item.fileUrl && item.type.startsWith('image/') ? (
                  <img src={item.fileUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full grid place-items-center text-xs text-neutral-500 p-2 text-center">{item.name}</div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-end p-2">
                  <p className="text-xs truncate opacity-0 group-hover:opacity-100">{item.name}</p>
                </div>
              </motion.button>
            ))}
            {!recent.length && <p className="text-sm text-neutral-500 col-span-full">no pieces yet. drop some above.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
