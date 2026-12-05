import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenRibbonPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; url: string; note: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => {
      const combined = [...prev, ...next].slice(0, 16);
      setNotes((n) => {
        const extended = [...n];
        while (extended.length < combined.length) extended.push('');
        return extended.slice(0, combined.length);
      });
      return combined;
    });
    const big = next.filter((f) => f.size > 40 * 1024 * 1024);
    if (big.length) {
      setWarns((w) => [...w, `${big.length} large file${big.length > 1 ? 's' : ''} — may feel slow while uploading. No hard limits.`]);
    }
  }, []);

  const updateNote = (i: number, val: string) => {
    setNotes((n) => {
      const next = [...n];
      next[i] = val;
      return next;
    });
  };

  const publish = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    setLinks([]);
    setProgress(0);
    const results: { id: string; name: string; url: string; note: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i]?.trim() || '';
      try {
        const res = await publishLocalFile(file, {
          caption: note || title.trim() || file.name,
          color: accent,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'lumenribbon', accent, note, sequence: i },
        });
        if (res.ok && res.id) {
          results.push({ id: res.id, name: file.name, url: shareUrls(res.id).app, note });
        }
      } catch (e: any) {
        setError(e.message || 'one file failed');
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setLinks(results);
    setStatus(results.length ? 'done' : 'idle');
    setFiles([]);
    setNotes([]);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 22 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2">Lumen Ribbon</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Unfurling sequence.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a living ribbon. Each step carries a quiet note and arrives with staggered springs. Shared title and soft accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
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
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} in the ribbon` : 'Drop files or click'}</p>
            <p className="text-neutral-500 text-sm mt-1">up to sixteen steps</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-6 space-y-3 max-h-64 overflow-y-auto">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.04 }}
                  className="flex flex-col gap-1.5 bg-black/30 rounded-2xl p-3 border border-white/5"
                >
                  <div className="flex justify-between text-sm text-neutral-300">
                    <span className="truncate flex-1">{f.name}</span>
                    <span className="text-xs text-neutral-500 ml-2">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  </div>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="Quiet note for this step"
                    className="bg-transparent border-0 text-[13px] text-neutral-400 placeholder:text-neutral-600 focus:outline-none w-full"
                  />
                </motion.div>
              ))}
            </div>
          )}

          <div className="flex gap-3 mb-5">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared ribbon title"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition"
            />
          </div>

          {warns.map((w, i) => (
            <p key={i} className="text-[13px] text-amber-300/80 mb-2 text-center">{w}</p>
          ))}

          {status === 'uploading' && (
            <div className="mb-5 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full"
                style={{ background: accent }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {status === 'uploading' ? `Unfurling… ${progress}%` : status === 'done' ? 'Ribbon sealed' : 'Seal the ribbon'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-2"
              >
                {links.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => navigate('share', l.id)}
                    className="block w-full text-left text-sm hover:underline truncate"
                    style={{ color: accent }}
                  >
                    {l.name}{l.note ? ` — ${l.note}` : ''} → {l.url}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
