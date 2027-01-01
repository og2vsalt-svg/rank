import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenAetherWeavePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large aether — may drift slowly while weaving. No hard limits.' : null);
    setFiles((p) => [...p, ...arr].slice(0, 14));
    setNotes((p) => [...p, ...arr.map(() => '')].slice(0, 14));
  }, []);

  const setNote = (i: number, v: string) => {
    setNotes((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  };

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const newLinks: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const caption = [title.trim(), notes[i]?.trim()].filter(Boolean).join(' · ') || file.name;
        const res = await publishLocalFile(file, {
          caption,
          color: accent,
          cardTitle: title || 'Aether piece',
          meta: { desk: 'lumenaetherweave', collection: title || 'untitled aether' },
        });
        if (res.ok && res.id) newLinks.push(shareUrls(res.id).app);
      }
      setLinks(newLinks);
    } catch (e) {
      console.error(e);
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <motion.div
            className="absolute -top-28 -left-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: accent }}
            animate={{ scale: [1, 1.08, 1], rotate: [0, 3, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="absolute -bottom-20 -right-16 w-64 h-64 bg-white/4 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Aether Weave</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Ethereal weaves of files.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living aether. Soft Apple spring drifts. Shared caption, individual notes, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every published link that lands in the public database.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Aether caption (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-current/25'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-current/25')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-current/25');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files or click to select</p>
            <p className="text-[13px] text-neutral-500 mt-1">Any type · soft warnings only</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-6">
              <p className="text-[13px] text-neutral-500 mb-3">{files.length} thread{files.length === 1 ? '' : 's'}</p>
              <div className="flex flex-col gap-2">
                <AnimatePresence>
                  {files.map((f, i) => (
                    <motion.div
                      key={f.name + i + f.size}
                      initial={{ opacity: 0, x: -16, scale: 0.97 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 16, scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 105, damping: 17, delay: i * 0.03 }}
                      className="flex flex-col gap-2 bg-black/40 border border-white/5 rounded-2xl px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ background: accent }} />
                        <span className="text-[14px] text-white truncate flex-1">{f.name}</span>
                        <span className="text-[12px] text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                        <button onClick={() => {
                          setFiles((p) => p.filter((_, j) => j !== i));
                          setNotes((p) => p.filter((_, j) => j !== i));
                        }} className="text-neutral-400 hover:text-white text-sm ml-2">×</button>
                      </div>
                      <input
                        value={notes[i] || ''}
                        onChange={(e) => setNote(i, e.target.value)}
                        placeholder="optional note for this thread"
                        className="w-full bg-black/30 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none"
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Weaving aether…' : 'Publish weave'}
          </motion.button>

          {links.length > 0 && (
            <div className="mt-8 space-y-3">
              <p className="text-sm text-neutral-400">Published links (Discord-ready):</p>
              {links.map((l, i) => (
                <button key={i} onClick={() => navigate('share', l.split('/').pop() || '')} className="text-sm text-blue-400 block truncate text-left hover:underline">{l}</button>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
