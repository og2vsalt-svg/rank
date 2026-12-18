import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietLumenCascadePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; link: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles(prev => [...prev, ...next].slice(0, 12));
    setLinks([]);
    setError('');
  }, []);

  const remove = (idx: number) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    setProgress(0);
    const out: typeof links = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const res = await publishLocalFile(f, {
        caption: note.trim() || title.trim() || f.name,
        color: accent,
        cardTitle: title.trim() || f.name,
        meta: { desk: 'quietlumencascade', cascade: title.trim() || 'lumen cascade', index: i },
      });
      if (res.ok && res.id) {
        out.push({
          id: res.id,
          name: f.name,
          link: shareUrls(res.id).embed,
          warn: res.warn || undefined,
        });
      } else if (res.error) {
        setError(res.error);
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setLinks(out);
    setBusy(false);
  };

  const totalSize = files.reduce((a, f) => a + f.size, 0);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 68, damping: 15 }}
          className="glass rounded-[40px] p-8 md:p-12"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">quiet lumen cascade</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Lumen cascade.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-10">
            Drop local files into a refined cascade of light veils. They settle as soft falling sheets with staggered Apple-style springs on frosted glass. Shared cascade name, per-veil notes, live previews, gentle lumen drifts. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault.
          </p>

          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Cascade title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#5AC8FA]/40"
          />

          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Shared note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#5AC8FA]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent glow</span>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/40 transition bg-black/20"
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click to choose'}</p>
          </div>

          {files.length > 0 && (
            <div className="space-y-3 mb-6">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 80, damping: 14, delay: i * 0.06 }}
                  className="glass rounded-2xl p-4 flex items-center justify-between"
                  style={{ borderColor: accent + '33' }}
                >
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                  <button onClick={() => remove(i)} className="text-xs text-neutral-400 hover:text-white shrink-0 ml-3">remove</button>
                </motion.div>
              ))}
            </div>
          )}

          {totalSize > 40 * 1024 * 1024 && (
            <p className="text-xs text-amber-300/80 mb-4">large cascade — may feel slow while uploading. nothing is blocked.</p>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? `publishing… ${progress}%` : 'publish cascade'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready</p>
                {links.map(l => (
                  <div key={l.id} className="glass rounded-2xl p-4">
                    <p className="text-xs text-neutral-400 mb-1">{l.name}</p>
                    <p className="text-sm text-[#5AC8FA] break-all">{l.link}</p>
                    {l.warn && <p className="text-xs text-amber-300/70 mt-1">{l.warn}</p>}
                    <button onClick={() => navigate('share', l.id)} className="text-xs text-white underline mt-2">view</button>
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
