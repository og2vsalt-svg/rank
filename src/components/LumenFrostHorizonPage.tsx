import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenFrostHorizonPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#5AC8FA');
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
      setWarn('Large file(s) — may take a quiet moment as the frost settles. Soft warning only. No hard limits.');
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
          caption: [caption.trim(), notes[i]?.trim()].filter(Boolean).join(' · ') || undefined,
          color,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'lumenfrosthorizon', step: i, note: notes[i] || null },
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
          className="glass rounded-[36px] p-8 md:p-12 border border-white/10 backdrop-blur-2xl bg-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Lumen Frost Horizon</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet frost.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living vertical frost cascade. Each settles with a staggered Apple-style spring and soft ice glow. Shared title and cool accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the frost</p>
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
              <div className="flex flex-col gap-4 mb-6">
                {files.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: 40, opacity: 0, scale: 0.92 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.07, type: 'spring', stiffness: 130, damping: 18 }}
                    className="relative w-full max-w-xs mx-auto aspect-[4/3] rounded-3xl overflow-hidden border border-white/15 bg-black/40"
                    style={{ boxShadow: `0 0 24px ${color}22` }}
                  >
                    {previews[i] ? (
                      <img src={previews[i]!} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-[11px] text-neutral-500 p-3 text-center">{f.name.slice(0, 20)}</div>
                    )}
                    <input
                      value={notes[i] || ''}
                      onChange={(e) => updateNote(i, e.target.value)}
                      placeholder="quiet note"
                      className="absolute bottom-0 inset-x-0 bg-black/70 text-[11px] text-white px-3 py-2 placeholder:text-neutral-500 focus:outline-none"
                    />
                  </motion.div>
                ))}
              </div>

              <div className="space-y-4">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Shared title"
                  className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
                />
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Quiet caption for the frost horizon"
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
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: color }}
          >
            {busy ? 'Settling frost…' : files.length ? `Share ${files.length} link${files.length > 1 ? 's' : ''}` : 'Drop files first'}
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
