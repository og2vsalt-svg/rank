import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  id: string;
  file: File;
  note: string;
  preview: string | null;
};

export default function LumenAuroraCascadePage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; link: string; name: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const next: Item[] = Array.from(files).map((file) => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      file,
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }));
    setItems((prev) => [...prev, ...next]);
    setResults([]);
    setError('');
  }, []);

  const updateNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const publishAll = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    setError('');
    const out: typeof results = [];
    for (const it of items) {
      const res = await publishLocalFile(it.file, {
        caption: it.note.trim() || title.trim() || it.file.name,
        color: accent,
        cardTitle: title.trim() || it.file.name,
        meta: { desk: 'lumenauroracascade', sharedTitle: title.trim() || null },
      });
      if (res.ok && res.id) {
        const link = shareUrls(res.id).embed;
        out.push({ id: res.id, link, name: it.file.name, warn: res.warn || undefined });
        try { await navigator.clipboard.writeText(link); } catch {}
      } else {
        setError(res.error || `failed on ${it.file.name}`);
        break;
      }
    }
    setBusy(false);
    if (out.length) setResults(out);
  };

  const large = items.some((it) => it.file.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12 mb-8"
        >
          <p className="text-[#5AC8FA] text-sm tracking-wide mb-2">lumen aurora cascade</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Cascading light.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">
            Drop local files into a living sequential cascade. Each settles with a soft delayed spring and shifting aurora glow.
            Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed.
            Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.
          </p>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/40 transition bg-black/20"
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
            <p className="text-neutral-300 text-sm">Drop files or click to choose several</p>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent</span>
          </div>

          {large && (
            <p className="text-xs text-amber-300/80 mb-4">large file(s) — may feel slow while uploading. nothing is blocked.</p>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publishAll}
            disabled={!items.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'publishing cascade…' : 'publish all & copy links'}
          </motion.button>
        </motion.div>

        <div className="space-y-4">
          <AnimatePresence>
            {items.map((it, i) => (
              <motion.div
                key={it.id}
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring', stiffness: 80, damping: 18, delay: i * 0.08 }}
                className="glass rounded-3xl p-5 flex gap-4 items-start relative overflow-hidden"
                style={{
                  boxShadow: `0 0 40px ${accent}22`,
                }}
              >
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at ${20 + i * 15}% 30%, ${accent}, transparent 60%)`,
                  }}
                />
                {it.preview && (
                  <img src={it.preview} alt="" className="w-16 h-16 object-cover rounded-2xl shrink-0 relative z-10" />
                )}
                <div className="flex-1 min-w-0 relative z-10">
                  <p className="text-white text-sm font-medium truncate">{it.file.name}</p>
                  <p className="text-xs text-neutral-500 mb-2">{(it.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={it.note}
                    onChange={(e) => updateNote(it.id, e.target.value)}
                    placeholder="Quiet note for this step"
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none"
                  />
                </div>
                <button onClick={() => remove(it.id)} className="text-xs text-neutral-500 hover:text-white relative z-10">×</button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-6 text-center">
              {error}
            </motion.p>
          )}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 glass rounded-3xl p-6 space-y-4"
            >
              <p className="text-xs text-neutral-500">discord embeds ready</p>
              {results.map((r) => (
                <div key={r.id} className="border-t border-white/5 pt-3 first:border-0 first:pt-0">
                  <p className="text-xs text-neutral-400 mb-1">{r.name}</p>
                  <p className="text-sm text-[#5AC8FA] break-all mb-1">{r.link}</p>
                  {r.warn && <p className="text-xs text-amber-300/70">{r.warn}</p>}
                  <button onClick={() => navigate('share', r.id)} className="text-xs text-white underline">
                    view
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
