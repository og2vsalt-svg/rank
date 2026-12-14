import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietCascadePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next]);
    const urls = next.map((f) => (f.type.startsWith('image/') ? URL.createObjectURL(f) : null));
    setPreviews((prev) => [...prev, ...urls]);
    setNotes((prev) => [...prev, ...next.map(() => '')]);
    if (next.some((f) => f.size > 40_000_000)) {
      setWarn('Large file(s) — the cascade may take a quiet moment to fall into place. Soft warning only. No hard limits.');
    }
    if (!title && next[0]) setTitle(next[0].name.replace(/\.[^.]+$/, ''));
    setResults([]);
  }, [title]);

  const updateNote = (i: number, v: string) => {
    setNotes((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  };

  const publishAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setResults([]);
    const out: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const res = await publishLocalFile(file, {
          caption: notes[i]?.trim() || undefined,
          color,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'quietcascade', index: i, note: notes[i] || null },
        });
        if (res.ok && res.id) {
          out.push({ link: shareUrls(res.id).app, name: file.name });
        } else {
          out.push({ error: res.error || 'Could not drop the piece.', name: file.name });
        }
      } catch (e: any) {
        out.push({ error: e.message, name: file.name });
      }
    }
    setResults(out);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/10 backdrop-blur-2xl bg-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#BF5AF2] mb-2">Quiet Cascade</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Pieces that fall into place.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files. They cascade downward with staggered Apple-style springs, each settling into a frosted card. Add a quiet note under any piece, share a title, then publish. Every link ships with a polished Discord embed. Soft size warnings only. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#BF5AF2]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#BF5AF2]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to start the cascade</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse · multiple welcome</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 space-y-4">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: -40, rotateX: 12 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: i * 0.12, type: 'spring', stiffness: 100, damping: 16 }}
                  className="glass rounded-3xl overflow-hidden border border-white/10 bg-black/30"
                >
                  <div className="flex items-center gap-4 p-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 shrink-0 bg-black/50">
                      {previews[i] ? <img src={previews[i]!} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-[9px] text-neutral-500 p-1 text-center">{f.name.slice(0, 10)}</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{f.name}</p>
                      <input
                        value={notes[i] || ''}
                        onChange={(e) => updateNote(i, e.target.value)}
                        placeholder="quiet note"
                        className="w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-500 focus:outline-none mt-1"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}

              <div className="space-y-4 pt-4">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Cascade title"
                  className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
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
                {warn && <p className="text-[13px] text-amber-300/80">{warn}</p>}
              </div>
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: color }}
          >
            {busy ? 'Cascading…' : files.length ? `Publish ${files.length} piece${files.length > 1 ? 's' : ''}` : 'Add files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-neutral-400 mb-1">{r.name}</p>
                    {r.link ? (
                      <button onClick={() => navigate('share', r.link!.split('/').pop() || '')} className="text-sm break-all text-left" style={{ color }}>{r.link}</button>
                    ) : (
                      <p className="text-sm text-red-400">{r.error}</p>
                    )}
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
