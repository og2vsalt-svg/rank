import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function SereneDropPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link?: string; error?: string; name: string }[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next]);
    setNotes((prev) => [...prev, ...next.map(() => '')]);
    const urls = next.map((f) => (f.type.startsWith('image/') ? URL.createObjectURL(f) : null));
    setPreviews((prev) => [...prev, ...urls]);
    if (next.some((f) => f.size > 40_000_000)) {
      setWarn('Large file(s) — may take a quiet moment. Soft warning only. No hard limits.');
    }
    if (!title && next[0]) setTitle(next[0].name.replace(/\.[^.]+$/, ''));
    setResults([]);
  }, [title]);

  const updateNote = (i: number, note: string) => {
    setNotes((prev) => prev.map((n, idx) => (idx === i ? note : n)));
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
          caption: notes[i].trim() || undefined,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'serenedrop', index: i },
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
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[48px] p-8 md:p-14 border border-white/10 backdrop-blur-3xl bg-white/[0.03]"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#30D158] mb-2">Serene Drop</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-4 text-white">Quiet settlement.</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed mb-10 max-w-2xl">
            Drop local files into a living glass field. Each settles with its own quiet note. Soft size warnings only. Every share ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#30D158]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#30D158]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#30D158]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/15 rounded-[32px] p-16 text-center mb-10 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[16px]">Drop files into the field</p>
            <p className="text-neutral-500 text-sm mt-2">or click to browse · multiple welcome</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Shared title (optional)"
                className="w-full bg-black/30 border border-white/10 rounded-3xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition mb-6"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                {files.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.05, type: 'spring', stiffness: 160, damping: 20 }}
                    className="glass rounded-3xl p-5 border border-white/10 bg-white/5"
                  >
                    {previews[i] ? (
                      <img src={previews[i]!} alt="" className="w-full h-32 object-cover rounded-2xl mb-3" />
                    ) : (
                      <div className="w-full h-32 rounded-2xl bg-black/40 grid place-items-center text-xs text-neutral-500 mb-3">{f.name.slice(0, 24)}</div>
                    )}
                    <p className="text-sm text-neutral-300 mb-2 truncate">{f.name}</p>
                    <textarea
                      value={notes[i]}
                      onChange={(e) => updateNote(i, e.target.value)}
                      placeholder="Quiet note for this file"
                      rows={2}
                      className="w-full bg-black/30 border border-white/10 rounded-2xl px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/20 resize-none"
                    />
                  </motion.div>
                ))}
              </div>
              {warn && <p className="text-[13px] text-amber-300/80 mt-4">{warn}</p>}
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publishAll}
            disabled={busy || !files.length}
            className="w-full rounded-3xl py-4.5 text-[16px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-[#30D158]"
          >
            {busy ? 'Settling…' : files.length ? `Settle ${files.length} share${files.length > 1 ? 's' : ''}` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-3">
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-neutral-400 mb-1">{r.name}</p>
                    {r.link ? (
                      <button onClick={() => navigate('share', r.link!.split('/').pop() || '')} className="text-sm break-all text-left text-[#30D158]">{r.link}</button>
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
