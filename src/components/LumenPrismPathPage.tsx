import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const PRISM = ['#0A84FF', '#64D2FF', '#30D158', '#FFD60A', '#FF9F0A', '#FF375F', '#BF5AF2'];

export default function LumenPrismPathPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [accents, setAccents] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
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
    setAccents((prev) => [...prev, ...next.map((_, i) => PRISM[(prev.length + i) % PRISM.length])]);
    if (next.some((f) => f.size > 40_000_000)) {
      setWarn('Large file(s) — may take a quiet moment. Soft warning only. No hard limits.');
    }
    if (!title && next[0]) setTitle(next[0].name.replace(/\.[^.]+$/, ''));
    setResults([]);
  }, [title]);

  const updateNote = (i: number, v: string) => {
    setNotes((prev) => prev.map((n, idx) => (idx === i ? v : n)));
  };

  const updateAccent = (i: number, v: string) => {
    setAccents((prev) => prev.map((c, idx) => (idx === i ? v : c)));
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
          color: accents[i] || '#0A84FF',
          cardTitle: title.trim() || file.name,
          meta: { desk: 'lumenprismpath', step: i, note: notes[i] || null, accent: accents[i] },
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
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/10 backdrop-blur-2xl bg-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#BF5AF2] mb-2">Lumen Prism Path</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet prism path.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living sequential prism path. Each step refracts with its own accent and soft spring arrival. Attach a quiet note. Shared title and caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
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
            <p className="text-neutral-300 text-[15px]">Drop files onto the path</p>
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
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Shared path title"
                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
              />
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Quiet caption for the path"
                rows={2}
                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition resize-none"
              />

              <div className="space-y-5">
                {files.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 120, damping: 18 }}
                    className="glass rounded-2xl p-4 flex gap-4 items-start"
                    style={{ boxShadow: `0 0 24px ${accents[i] || '#BF5AF2'}22` }}
                  >
                    <div
                      className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-black/40"
                      style={{ boxShadow: `0 0 16px ${accents[i] || '#BF5AF2'}44` }}
                    >
                      {previews[i] ? (
                        <img src={previews[i]!} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-[9px] text-neutral-500 p-1 text-center leading-tight">{f.name.slice(0, 12)}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <p className="text-sm text-white truncate">{f.name}</p>
                      <input
                        value={notes[i] || ''}
                        onChange={(e) => updateNote(i, e.target.value)}
                        placeholder="Quiet note for this step"
                        className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                      />
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-neutral-500">Accent</label>
                        <input
                          type="color"
                          value={accents[i] || '#BF5AF2'}
                          onChange={(e) => updateAccent(i, e.target.value)}
                          className="w-8 h-8 rounded-full border border-white/10 bg-transparent cursor-pointer"
                        />
                        <span className="text-[11px] text-neutral-500">{accents[i]}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              {warn && <p className="text-[13px] text-amber-300/80">{warn}</p>}
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-gradient-to-r from-[#BF5AF2] to-[#0A84FF]"
          >
            {busy ? 'Refracting into path…' : files.length ? `Settle ${files.length} step${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-neutral-400 mb-1">{r.name}</p>
                    {r.link ? (
                      <button onClick={() => navigate('share', r.link!.split('/').pop() || '')} className="text-sm break-all text-left text-[#BF5AF2]">{r.link}</button>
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
