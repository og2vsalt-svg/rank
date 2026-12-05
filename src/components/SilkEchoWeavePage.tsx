import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const SILK_COLORS = ['#0A84FF', '#64D2FF', '#AF52DE', '#FF9F0A', '#30D158', '#FF375F', '#BF5AF2'];

export default function SilkEchoWeavePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; url: string; name: string; note: string; warn?: string | null; color: string }[]>([]);
  const [warn, setWarn] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onSelect = useCallback((list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list);
    setFiles((prev) => {
      const combined = [...prev, ...next].slice(0, 10);
      setNotes((n) => {
        const extended = [...n];
        while (extended.length < combined.length) extended.push('');
        return extended.slice(0, combined.length);
      });
      const hasLarge = combined.some((f) => f.size > 45 * 1024 * 1024);
      setWarn(hasLarge ? 'Some threads are large. The weave may settle slowly. No hard limits.' : '');
      return combined;
    });
    setResults([]);
  }, []);

  const updateNote = (i: number, v: string) => {
    setNotes((prev) => {
      const copy = [...prev];
      copy[i] = v;
      return copy;
    });
  };

  const remove = (i: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setNotes((prev) => prev.filter((_, idx) => idx !== i));
  };

  const weave = async () => {
    if (!files.length) return;
    setBusy(true);
    setWarn('');
    const outs: typeof results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i]?.trim() || '';
      const color = SILK_COLORS[i % SILK_COLORS.length];
      try {
        const res = await publishLocalFile(file, {
          caption: note || sharedTitle || 'silk echo weave',
          color: accent || color,
          cardTitle: note ? note.slice(0, 80) : (sharedTitle || file.name),
          author: sharedTitle || 'silk weave',
          meta: { weave: true, echo: true, silk: true, index: i },
        });
        if (res.ok && res.id) {
          const urls = shareUrls(res.id);
          outs.push({ id: res.id, url: urls.app, name: file.name, note, warn: res.warn, color });
        } else {
          setWarn(res.error || `failed on ${file.name}`);
          break;
        }
      } catch (e: any) {
        setWarn(e?.message || 'weave slipped');
        break;
      }
    }
    setResults(outs);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[#64D2FF] text-sm font-medium tracking-widest uppercase mb-3">silk echo weave</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-3">threads that echo into silk.</h1>
          <p className="text-neutral-400 text-sm max-w-md mx-auto leading-relaxed">
            Drop local files into a living sequential silk echo. Each arrives with a soft delayed spring and carries its own quiet note. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 110, damping: 20 }}
          className="glass rounded-[36px] p-8 sm:p-10"
        >
          <label
            className="block cursor-pointer rounded-[28px] border border-dashed border-white/12 hover:border-[#64D2FF]/40 p-10 text-center transition mb-6"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onSelect(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => onSelect(e.target.files)} />
            <p className="text-white font-medium">{files.length ? `${files.length} thread${files.length > 1 ? 's' : ''} ready to weave` : 'click or drop files'}</p>
            <p className="text-xs text-neutral-500 mt-2">up to 10 · no hard limits · only slowness warnings</p>
          </label>

          <div className="space-y-3 mb-6">
            <input
              value={sharedTitle}
              onChange={(e) => setSharedTitle(e.target.value)}
              placeholder="shared title for the weave"
              className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-[#64D2FF]/40"
            />
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-500">Accent</span>
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
              <span className="text-xs text-neutral-400">{accent}</span>
            </div>
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, x: -16, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ type: 'spring', stiffness: 130, damping: 17, delay: i * 0.045 }}
                className="flex items-start gap-3 mb-3 p-4 rounded-2xl bg-white/5 border border-white/8"
              >
                <div className="w-1.5 h-10 rounded-full shrink-0" style={{ background: SILK_COLORS[i % SILK_COLORS.length] }} />
                <div className="flex-1">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-[11px] text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="quiet note for this thread"
                    className="mt-2 w-full bg-transparent text-xs text-neutral-300 outline-none placeholder:text-neutral-600"
                  />
                </div>
                <button onClick={() => remove(i)} className="text-neutral-500 hover:text-white text-xs">×</button>
              </motion.div>
            ))}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={!files.length || busy}
            onClick={weave}
            className="w-full py-3.5 rounded-full bg-white text-black text-sm font-medium disabled:opacity-40 transition"
          >
            {busy ? 'weaving echoes…' : 'weave & share'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-3"
              >
                <p className="text-xs text-neutral-400">weave complete · Discord embeds ready</p>
                {results.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07, type: 'spring', stiffness: 115, damping: 15 }}
                    className="rounded-2xl bg-white/5 border border-white/10 p-4"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                      <p className="text-xs text-neutral-400">{r.name}{r.note ? ` · ${r.note}` : ''}</p>
                    </div>
                    <p className="text-sm break-all text-neutral-200 mb-3">{r.url}</p>
                    {r.warn && <p className="text-xs text-amber-300/80 mb-2">{r.warn}</p>}
                    <div className="flex gap-2">
                      <button onClick={() => navigator.clipboard.writeText(r.url)} className="px-3 py-1.5 rounded-full glass text-xs">copy</button>
                      <button onClick={() => navigate('share', r.id)} className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white text-xs">open</button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
