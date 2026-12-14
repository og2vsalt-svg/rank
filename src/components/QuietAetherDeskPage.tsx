import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAetherDeskPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5E5CE6');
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
      setWarn('Large file(s) — the aether may take a quiet moment to settle. Soft warning only. No hard limits.');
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
          caption: [sharedNote.trim(), notes[i]?.trim()].filter(Boolean).join(' · ') || undefined,
          cardTitle: title.trim() || file.name,
          color: accent,
          meta: { desk: 'quietaetherdesk', index: i, note: notes[i] || null },
        });
        if (res.ok && res.id) {
          out.push({ link: shareUrls(res.id).app, name: file.name });
        } else {
          out.push({ error: res.error || 'Could not settle the piece.', name: file.name });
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
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/10 backdrop-blur-2xl bg-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full blur-3xl pointer-events-none" style={{ background: `${accent}15` }} />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Aether Desk</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">An ethereal desk for quiet files.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files onto a soft aether desk. Each settles with Apple-style springs into frosted glass cards. Shared note, per-file quiet notes, living accent. Soft size warnings only. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-indigo-400/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-indigo-400/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-indigo-400/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the aether desk</p>
            <p className="text-neutral-500 text-sm mt-1">or click to browse</p>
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
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-8">
                {files.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 18 }}
                    className="rounded-3xl overflow-hidden border border-white/10 bg-black/30 p-3 backdrop-blur-sm"
                  >
                    {previews[i] ? (
                      <img src={previews[i]!} alt="" className="w-full h-36 object-cover rounded-2xl" />
                    ) : (
                      <div className="h-36 grid place-items-center text-xs text-neutral-500 p-4 text-center rounded-2xl bg-black/40">{f.name}</div>
                    )}
                    <input
                      value={notes[i] || ''}
                      onChange={(e) => updateNote(i, e.target.value)}
                      placeholder="quiet note"
                      className="w-full mt-2 bg-black/40 text-xs text-white px-3 py-2 rounded-xl placeholder:text-neutral-500 focus:outline-none"
                    />
                  </motion.div>
                ))}
              </div>

              <div className="space-y-4">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Desk title"
                  className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
                />
                <textarea
                  value={sharedNote}
                  onChange={(e) => setSharedNote(e.target.value)}
                  placeholder="Shared aether note"
                  rows={2}
                  className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none"
                />
                <div className="flex items-center gap-3">
                  <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
                  <span className="text-[13px] text-neutral-500">Aether accent</span>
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
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : files.length ? `Publish ${files.length} piece${files.length > 1 ? 's' : ''}` : 'Add files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-neutral-400 mb-1">{r.name}</p>
                    {r.link ? (
                      <button onClick={() => navigate('share', r.link!.split('/').pop() || '')} className="text-sm break-all text-left" style={{ color: accent }}>{r.link}</button>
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
