import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function LumenNebulaPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files || []);
    if (!list.length) return;
    const big = list.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'chunky drop — may feel slow while reading. no hard limit.' : '');
    setFiles((prev) => [...list, ...prev].slice(0, 16));
    setNotes((prev) => [...Array(list.length).fill(''), ...prev].slice(0, 16));
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const out: { id: string; name: string; embed: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || '';
      const res = await publishLocalFile(file, {
        caption: note || title || undefined,
        color: accent,
        cardTitle: title ? `${title} — ${file.name}` : file.name,
        meta: { desk: 'lumenebula', note },
      });
      if (res.ok && res.id) {
        out.push({ id: res.id, name: file.name, embed: res.embed || shareUrls(res.id).embed });
      }
    }
    setLinks(out);
    setBusy(false);
    if (out.length) {
      setFiles([]);
      setNotes([]);
    }
  };

  return (
    <div
      className="mesh min-h-screen"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] text-[#5AC8FA] tracking-wide mb-2">lumen nebula</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">A living lumen nebula.</h1>
          <p className="text-neutral-400 text-sm mt-2 max-w-md mx-auto">Drop local files into a soft nebula. They drift and settle with staggered Apple-style springs and gentle glows. Attach a quiet note to each. Shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.</p>
        </motion.div>

        <motion.div
          animate={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          className="glass rounded-[42px] p-8 border-2 border-dashed mb-6 text-center transition"
        >
          <p className="text-sm text-neutral-300">Drop files into the nebula</p>
          <p className="text-xs text-neutral-500 mt-1">or click to browse · soft warnings only</p>
          <input
            type="file"
            multiple
            className="hidden"
            id="lumenebula-input"
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              if (list.length) {
                const big = list.some((f) => f.size > 40 * 1024 * 1024);
                setWarn(big ? 'chunky drop — may feel slow. no hard limit.' : '');
                setFiles((prev) => [...list, ...prev].slice(0, 16));
                setNotes((prev) => [...Array(list.length).fill(''), ...prev].slice(0, 16));
              }
            }}
          />
          <label htmlFor="lumenebula-input" className="inline-block mt-4 text-xs px-4 py-2 rounded-full glass cursor-pointer">choose files</label>
        </motion.div>

        {warn && <p className="text-xs text-amber-300/80 text-center mb-4">{warn}</p>}

        <div className="flex flex-wrap justify-center gap-5 mb-6">
          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + f.size + i}
                layout
                initial={{ opacity: 0, scale: 0.85, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 140, damping: 16, delay: i * 0.04 }}
                className="glass rounded-3xl p-4 w-44 flex flex-col gap-2 relative"
                style={{ borderColor: accent + '55', boxShadow: `0 0 20px ${accent}22` }}
              >
                <div className="absolute -inset-1 rounded-3xl opacity-30 blur-sm pointer-events-none" style={{ background: accent }} />
                <div className="relative flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full grid place-items-center text-[9px] text-white" style={{ background: accent }}>
                    {f.type.startsWith('image/') ? 'img' : 'file'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white truncate">{f.name}</p>
                    <p className="text-[10px] text-neutral-500">{pretty(f.size)}</p>
                  </div>
                  <button onClick={() => {
                    setFiles(files.filter((_, j) => j !== i));
                    setNotes(notes.filter((_, j) => j !== i));
                  }} className="text-[10px] text-neutral-500 hover:text-red-400">×</button>
                </div>
                <input
                  value={notes[i] || ''}
                  onChange={(e) => {
                    const next = [...notes];
                    next[i] = e.target.value;
                    setNotes(next);
                  }}
                  placeholder="quiet note"
                  className="relative w-full bg-black/20 border border-white/5 rounded-xl px-2 py-1.5 text-[11px] text-white placeholder:text-neutral-500 focus:outline-none"
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared nebula title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
          />
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-400">accent</label>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer" />
            <span className="text-xs text-neutral-500">{accent}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!files.length || busy}
            onClick={publish}
            className="w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-50"
          >
            {busy ? 'publishing…' : `publish ${files.length || ''} file${files.length === 1 ? '' : 's'}`}
          </motion.button>
        </div>

        {links.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <p className="text-xs text-neutral-500 text-center">links ready · discord embeds on every one</p>
            {links.map((l) => (
              <div key={l.id} className="glass rounded-2xl p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{l.name}</p>
                  <p className="text-xs text-neutral-500 truncate">{l.embed}</p>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(l.embed)}
                  className="text-xs px-3 py-1.5 rounded-full glass"
                >copy</button>
              </div>
            ))}
            <button onClick={() => navigate('share')} className="block mx-auto text-xs text-[#5AC8FA]">view in shares</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
