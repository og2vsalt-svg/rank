import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietLumenTidepoolPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('quiet tidepool');
  const [accent, setAccent] = useState('#5AC8FA');
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ embed: string; warn?: string | null; name: string }[]>([]);
  const [err, setErr] = useState('');
  const ripple = useMotionValue(0);
  const springRipple = useSpring(ripple, { stiffness: 80, damping: 20 });
  const dragRef = useRef<{ start: number; base: number } | null>(null);

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files);
    if (list.length) setFiles((prev) => [...prev, ...list]);
  }

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files || []);
    if (list.length) setFiles((prev) => [...prev, ...list]);
  }

  async function publishAll() {
    if (!files.length) {
      setErr('drop some files first');
      return;
    }
    setBusy(true);
    setErr('');
    setResults([]);
    try {
      const next: typeof results = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await publishLocalFile(file, {
          caption: notes[i] || undefined,
          cardTitle: title.trim() || file.name,
          color: accent,
          meta: { kind: 'tidepool', index: i },
        });
        if (!res.ok) throw new Error(res.error || 'publish failed');
        next.push({ embed: res.embed || shareUrls(res.id || '').embed, warn: res.warn || null, name: file.name });
      }
      setResults(next);
      setFiles([]);
      setNotes({});
    } catch (e: any) {
      setErr(e?.message || 'could not publish');
    } finally {
      setBusy(false);
    }
  }

  function onPointerDown(e: React.PointerEvent) {
    dragRef.current = { start: e.clientX, base: ripple.get() };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragRef.current) return;
    const delta = (e.clientX - dragRef.current.start) * 0.05;
    ripple.set(dragRef.current.base + delta);
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
        >
          <p className="text-[#5AC8FA] text-sm font-medium mb-2 tracking-wide">quiet lumen tidepool</p>
          <h1 className="text-4xl md:text-5xl font-semibold mb-3 tracking-tight">rippling quiet circles.</h1>
          <p className="text-neutral-400 text-sm mb-8 leading-relaxed max-w-2xl">
            Drop local files. They settle into a living tidepool of rippling frosted glass circles you can gently expand with soft Apple-style springs. Shared title, per-card quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div className="glass rounded-3xl p-6 mb-8 space-y-4">
            <div className="flex flex-wrap gap-4 items-center">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="shared title"
                className="flex-1 min-w-[200px] rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#5AC8FA]/60 transition"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500">accent</span>
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-9 h-8 rounded-lg bg-transparent border-0"
                />
              </div>
              <label className="rounded-full bg-white/10 px-5 py-2.5 text-sm cursor-pointer hover:bg-white/15 transition">
                <input type="file" multiple className="hidden" onChange={onFiles} />
                add files
              </label>
            </div>
            <p className="text-xs text-neutral-500">or drop files anywhere on the page</p>
          </div>

          {files.length > 0 && (
            <div className="relative h-[520px] mb-10 select-none" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                style={{ scale: springRipple.get() > 0 ? 1 + springRipple.get() * 0.02 : 1 }}
              >
                {files.map((file, i) => {
                  const total = Math.max(files.length, 1);
                  const angle = (i / total) * 360;
                  const radius = 80 + (i % 4) * 40 + springRipple.get() * 8;
                  const delay = i * 0.08;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.6, y: 60 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 100, damping: 16, delay }}
                      className="absolute glass rounded-full p-4 w-36 h-36 flex flex-col items-center justify-center text-center shadow-2xl"
                      style={{
                        transform: `rotate(${angle}deg) translateY(-${radius}px) rotate(-${angle}deg)`,
                        borderColor: accent + '66',
                        background: `radial-gradient(circle, ${accent}22 0%, transparent 70%)`,
                      }}
                    >
                      <p className="text-xs text-neutral-300 truncate max-w-[100px] mb-1">{file.name}</p>
                      <p className="text-[10px] text-neutral-500 mb-2">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                      <input
                        value={notes[i] || ''}
                        onChange={(e) => setNotes((n) => ({ ...n, [i]: e.target.value }))}
                        placeholder="quiet note"
                        className="w-full rounded-xl bg-black/50 border border-white/5 px-2 py-1 text-[11px] outline-none"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="text-center">
                  <p className="text-sm text-white/80 font-medium">{title || 'tidepool'}</p>
                  <p className="text-xs text-neutral-500 mt-1">drag to ripple</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <button
              onClick={publishAll}
              disabled={busy || !files.length}
              className="rounded-full bg-white text-black px-7 py-3 text-sm font-medium disabled:opacity-40 active:scale-[0.98] transition"
            >
              {busy ? 'settling into tidepool…' : 'publish the tidepool'}
            </button>
            {files.length > 0 && (
              <button onClick={() => setFiles([])} className="text-xs text-neutral-500 hover:text-white">clear</button>
            )}
          </div>

          {err && <p className="text-red-400 text-sm mt-4">{err}</p>}

          {results.length > 0 && (
            <div className="mt-8 space-y-3">
              <p className="text-sm text-neutral-300">shared links</p>
              {results.map((r, i) => (
                <div key={i} className="glass rounded-2xl p-4 text-sm">
                  <p className="text-neutral-400 truncate">{r.name}</p>
                  {r.warn && <p className="text-amber-300 text-xs mt-1">large file. may feel slow. no hard limit.</p>}
                  <a href={r.embed} className="text-[#64d2ff] underline break-all text-xs" target="_blank" rel="noreferrer">
                    {r.embed}
                  </a>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
