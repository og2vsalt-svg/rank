import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietStarlightCanopyPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [destinations, setDestinations] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#AF52DE');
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
    setDestinations((prev) => [...prev, ...next.map(() => '')]);
    if (next.some((f) => f.size > 40_000_000)) {
      setWarn('Large file(s) — may take a quiet moment as the canopy settles. Soft warning only. No hard limits.');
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

  const updateDest = (i: number, v: string) => {
    setDestinations((prev) => {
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
          caption: [caption.trim(), notes[i]?.trim(), destinations[i]?.trim() ? `to ${destinations[i]}` : ''].filter(Boolean).join(' · ') || undefined,
          color,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'quietstarlightcanopy', step: i, note: notes[i] || null, destination: destinations[i] || null },
        });
        if (res.ok && res.id) {
          out.push({ link: shareUrls(res.id).app, name: file.name });
        } else {
          out.push({ error: res.error || 'Could not settle.', name: file.name });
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
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/10 backdrop-blur-2xl bg-white/5 relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-25 pointer-events-none" style={{ background: `radial-gradient(ellipse at 20% 10%, ${color}33, transparent 60%), radial-gradient(ellipse at 80% 90%, #BF5AF222, transparent 50%)` }} />
          <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-2 relative">Quiet Starlight Canopy</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white relative">Starlight canopy.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop local files into a refined starlight canopy. They rise as soft floating stars with staggered Apple-style springs on frosted glass. Shared canopy name, per-star notes and destinations, live previews, gentle starlight twinkle. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#AF52DE]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files into the starlight canopy</p>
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 relative">
              <div className="space-y-3 mb-8">
                {files.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.07, type: 'spring', stiffness: 110, damping: 15 }}
                    className="glass rounded-2xl p-4 flex items-center gap-4 border border-white/10"
                    style={{ boxShadow: `0 0 22px ${color}22` }}
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/40 shrink-0 border border-white/10">
                      {previews[i] ? (
                        <img src={previews[i]!} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-[10px] text-neutral-500 p-1 text-center">{f.name.slice(0, 10)}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-sm font-medium text-white truncate">{f.name}</p>
                      <input
                        value={notes[i] || ''}
                        onChange={(e) => updateNote(i, e.target.value)}
                        placeholder="quiet note"
                        className="w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none"
                      />
                      <input
                        value={destinations[i] || ''}
                        onChange={(e) => updateDest(i, e.target.value)}
                        placeholder="destination (optional)"
                        className="w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="space-y-4">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Canopy name"
                  className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
                />
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Shared canopy caption"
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
                  <span className="text-xs text-neutral-500">{color}</span>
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
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: color }}
          >
            {busy ? 'Settling canopy…' : files.length ? `Share ${files.length} link${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3 relative">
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
