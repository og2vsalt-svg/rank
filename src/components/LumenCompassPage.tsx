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

const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export default function LumenCompassPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#30D158');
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
    setFiles((prev) => [...list, ...prev].slice(0, 8));
    setNotes((prev) => [...Array(list.length).fill(''), ...prev].slice(0, 8));
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const out: { id: string; name: string; embed: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const note = notes[i] || '';
      const dir = directions[i % directions.length];
      const res = await publishLocalFile(file, {
        caption: note || title || undefined,
        color: accent,
        cardTitle: title ? `${title} ${dir} — ${file.name}` : `${dir}: ${file.name}`,
        meta: { desk: 'lumencompass', note, direction: dir },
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
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] text-[#30D158] tracking-wide mb-2">lumen compass</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Files settle on a living compass.</h1>
          <p className="text-neutral-400 text-sm mt-2 max-w-md mx-auto">Drop local files. They arrange themselves around a quiet center with staggered Apple-style springs. Each carries a direction and its own note. Shared title and accent. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.</p>
        </motion.div>

        <motion.div
          animate={{ borderColor: dragging ? accent : 'rgba(255,255,255,0.08)' }}
          className="glass rounded-[42px] p-8 border-2 border-dashed mb-6 text-center transition"
        >
          <p className="text-sm text-neutral-300">Drop files here</p>
          <p className="text-xs text-neutral-500 mt-1">or click to browse · up to 8 directions · soft warnings only</p>
          <input
            type="file"
            multiple
            className="hidden"
            id="compass-input"
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              if (list.length) {
                const big = list.some((f) => f.size > 40 * 1024 * 1024);
                setWarn(big ? 'chunky drop — may feel slow. no hard limit.' : '');
                setFiles((prev) => [...list, ...prev].slice(0, 8));
                setNotes((prev) => [...Array(list.length).fill(''), ...prev].slice(0, 8));
              }
            }}
          />
          <label htmlFor="compass-input" className="inline-block mt-4 text-xs px-4 py-2 rounded-full glass cursor-pointer">choose files</label>
        </motion.div>

        {warn && <p className="text-xs text-amber-300/80 text-center mb-4">{warn}</p>}

        <div className="relative aspect-square max-w-md mx-auto mb-8">
          <div className="absolute inset-0 grid place-items-center">
            <div className="w-24 h-24 rounded-full glass border border-white/10 grid place-items-center text-xs text-neutral-400">center</div>
          </div>
          <AnimatePresence>
            {files.map((f, i) => {
              const angle = (i / Math.max(files.length, 1)) * 360 - 90;
              const rad = (angle * Math.PI) / 180;
              const r = 38;
              const x = 50 + r * Math.cos(rad);
              const y = 50 + r * Math.sin(rad);
              return (
                <motion.div
                  key={f.name + f.size + i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1, left: `${x}%`, top: `${y}%` }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 16, delay: i * 0.05 }}
                  className="absolute w-36 -translate-x-1/2 -translate-y-1/2 glass rounded-2xl p-3"
                  style={{ borderColor: accent + '50' }}
                >
                  <p className="text-[10px] text-[#30D158] mb-1">{directions[i % directions.length]}</p>
                  <p className="text-xs text-white truncate">{f.name}</p>
                  <p className="text-[10px] text-neutral-500">{pretty(f.size)}</p>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => {
                      const next = [...notes];
                      next[i] = e.target.value;
                      setNotes(next);
                    }}
                    placeholder="note"
                    className="w-full mt-1 bg-black/20 border border-white/5 rounded-lg px-2 py-1 text-[10px] text-white placeholder:text-neutral-500 focus:outline-none"
                  />
                  <button onClick={() => {
                    setFiles(files.filter((_, j) => j !== i));
                    setNotes(notes.filter((_, j) => j !== i));
                  }} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-black/60 text-[10px] text-neutral-400 hover:text-red-400">×</button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared compass title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#30D158]/40"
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
            className="w-full py-3.5 bg-[#30D158] text-black rounded-full text-sm font-medium disabled:opacity-50"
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
            <button onClick={() => navigate('share')} className="block mx-auto text-xs text-[#30D158]">view in shares</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
