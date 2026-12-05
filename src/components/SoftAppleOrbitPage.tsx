import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function SoftAppleOrbitPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<{ file: File; note: string; id: string; angle: number }[]>([]);
  const [title, setTitle] = useState('Quiet Orbit');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; note: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) {
      setFiles((prev) => {
        const next = [
          ...prev,
          ...dropped.map((f, i) => ({
            file: f,
            note: '',
            id: Math.random().toString(36).slice(2),
            angle: (prev.length + i) * (360 / Math.max(dropped.length + prev.length, 8)),
          })),
        ].slice(0, 12);
        return next;
      });
    }
  }, []);

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const item of files) {
      const res = await publishLocalFile(item.file, {
        caption: item.note.trim() || caption || title,
        color: accent,
        cardTitle: title,
        meta: { orbit: true, sharedTitle: title, angle: item.angle },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: item.file.name, note: item.note });
      } else {
        setError(res.error || `failed on ${item.file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  const hasLarge = files.some((f) => f.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">soft apple orbit</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Living orbital arrivals.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-lg mx-auto leading-relaxed">
            Drop local files into a quiet orbiting ring. They settle with staggered Apple-style springs around a shared title and accent.
            Attach a quiet note to each. Soft size warnings only — large files may feel slow, never refused.
            Every resulting link ships with a polished Discord embed. All prior desks remain fully intact.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shared title"
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40"
            />
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared caption (optional)"
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40"
            />
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-12 h-12 rounded-xl border border-white/10 bg-transparent cursor-pointer"
              />
              <span className="text-sm text-neutral-400">Accent color</span>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className="glass rounded-[2rem] p-10 text-center border-2 border-dashed border-white/15 hover:border-white/25 cursor-pointer relative overflow-hidden"
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => {
              const next = Array.from(e.target.files || []);
              setFiles((prev) => [
                ...prev,
                ...next.map((f, i) => ({
                  file: f,
                  note: '',
                  id: Math.random().toString(36).slice(2),
                  angle: (prev.length + i) * 45,
                })),
              ].slice(0, 12));
            }} />
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border border-white/20" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-white/10" />
            </div>
            <p className="text-neutral-200 relative z-10">{files.length ? `${files.length} in orbit` : 'Drop files or click to begin the orbit'}</p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="relative h-64 glass rounded-3xl overflow-hidden flex items-center justify-center">
            <div className="absolute text-xs text-neutral-500">{title}</div>
            <AnimatePresence>
              {files.map((item, i) => {
                const rad = (item.angle * Math.PI) / 180;
                const radius = 90;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.6, x: 0, y: 0 }}
                    animate={{ opacity: 1, scale: 1, x, y }}
                    exit={{ opacity: 0, scale: 0.4 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.06 }}
                    className="absolute w-14 h-14 rounded-2xl glass flex items-center justify-center text-[10px] text-center p-1 border border-white/20"
                    style={{ borderColor: accent + '55' }}
                  >
                    <span className="truncate px-1">{item.file.name.slice(0, 8)}</span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {files.map((item) => (
          <div key={item.id} className="flex gap-3 items-center">
            <span className="text-xs text-neutral-500 w-24 truncate">{item.file.name}</span>
            <input
              value={item.note}
              onChange={(e) => setFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, note: e.target.value } : f))}
              placeholder="quiet note"
              className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm outline-none"
            />
          </div>
        ))}

        {hasLarge && <p className="text-amber-400/90 text-xs text-center">Large files may feel slow to settle. No hard limits.</p>}
        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

        <div className="flex justify-center gap-4">
          <button
            onClick={publish}
            disabled={!files.length || busy}
            className="px-7 py-3 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition"
          >
            {busy ? 'settling…' : 'publish orbit'}
          </button>
          <button onClick={() => navigate('home')} className="px-6 py-3 rounded-full glass text-sm">home</button>
        </div>

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <p className="text-sm text-neutral-400 text-center">Polished Discord embeds ready</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-2xl p-4">
                  <p className="text-sm text-white truncate">{r.name}</p>
                  <code className="text-xs text-[#0A84FF] break-all block mt-1">{r.embed}</code>
                  {r.note && <p className="text-xs text-neutral-500 mt-1">{r.note}</p>}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
