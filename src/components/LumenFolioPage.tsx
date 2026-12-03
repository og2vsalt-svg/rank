import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function LumenFolioPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const [current, setCurrent] = useState(0);

  const onFiles = (list: FileList | null) => {
    const arr = list ? Array.from(list) : [];
    setFiles(arr);
    const big = arr.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'heavy files. the folio may load slowly. no hard limit, only a gentle note.' : '');
    setCurrent(0);
  };

  const publish = async () => {
    if (!files.length) {
      setErr('add pages to the folio');
      return;
    }
    setBusy(true);
    setErr('');
    setLinks([]);
    const newLinks: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await publishLocalFile(file, {
          caption: title.trim() || `page ${i + 1}`,
          cardTitle: `${title || 'folio'} · ${file.name}`,
          color: accent,
          meta: { desk: 'lumenfolio', page: i + 1, total: files.length, accent },
        });
        if (!res.ok || !res.id) {
          setErr(res.error || `failed on page ${i + 1}`);
          return;
        }
        if (res.warn) setWarn(res.warn);
        newLinks.push(shareUrls(res.id).app);
      }
      setLinks(newLinks);
      try { await navigator.clipboard.writeText(newLinks.join('\n')); } catch {}
    } catch (e: any) {
      setErr(e?.message || 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-2xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, rotateY: -8, y: 20 }}
          animate={{ opacity: 1, rotateY: 0, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[32px] p-8 relative overflow-hidden"
          style={{ perspective: 1000 }}
        >
          <motion.div
            className="absolute -right-20 -top-20 w-64 h-64 rounded-full blur-3xl opacity-30"
            style={{ background: accent }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 7, repeat: Infinity }}
          />
          <p className="text-sm tracking-wide mb-2" style={{ color: accent }}>lumen folio</p>
          <h1 className="text-3xl font-semibold mb-3 tracking-tight">a quiet bound collection of shares.</h1>
          <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
            Drop local files as pages of a folio. Each becomes a polished share under a shared title. Turn through them with spring motion. Soft size warnings only. Discord embeds on every link. Human-crafted Apple springs on frosted glass.
          </p>

          <div className="flex items-center gap-3 mb-4">
            <label className="text-xs text-neutral-400">accent</label>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-xl border border-white/10 bg-transparent cursor-pointer" />
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="folio title"
            className="w-full mb-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm placeholder:text-neutral-500 focus:outline-none"
          />

          <label
            className="block cursor-pointer rounded-2xl border border-dashed border-white/15 hover:border-white/30 p-8 text-center transition mb-4"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
          >
            <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            <p className="text-sm text-neutral-300">{files.length ? `${files.length} pages ready` : 'drop pages into the folio'}</p>
          </label>

          {files.length > 0 && (
            <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
              <button onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0} className="px-3 py-1 rounded-full bg-white/5 disabled:opacity-30">prev</button>
              <span>page {current + 1} of {files.length}</span>
              <button onClick={() => setCurrent((c) => Math.min(files.length - 1, c + 1))} disabled={current === files.length - 1} className="px-3 py-1 rounded-full bg-white/5 disabled:opacity-30">next</button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {files[current] && (
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 40, rotateY: 12 }}
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                exit={{ opacity: 0, x: -40, rotateY: -12 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                className="mb-4 p-4 rounded-2xl bg-white/5 text-xs text-neutral-400"
              >
                {files[current].name} · {(files[current].size / 1024 / 1024).toFixed(1)} MB
              </motion.div>
            )}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300/80 mb-3">{warn}</p>}
          {err && <p className="text-xs text-red-400 mb-3">{err}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full py-3 rounded-full text-white text-sm font-medium disabled:opacity-50"
            style={{ background: accent }}
          >
            {busy ? 'binding…' : 'publish folio'}
          </motion.button>

          {links.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-xs text-neutral-400 space-y-1">
              <p>folio links copied:</p>
              {links.map((l, i) => <p key={i} className="break-all">{l}</p>)}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
