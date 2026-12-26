import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.max(1, Math.round(n / 1024)) + ' KB';
  if (n < 1024 * 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + ' MB';
  return (n / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

const ACCENTS = ['#0A84FF', '#30D158', '#FF9F0A', '#BF5AF2', '#FF375F', '#64D2FF'];

export default function SilkHarborPrismPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [copied, setCopied] = useState('');
  const [preview, setPreview] = useState<{ title: string; desc: string } | null>(null);

  const onFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next = [...files, ...Array.from(list)];
    setFiles(next);
    const big = next.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'large drop — the browser may feel slow while it encodes and sends. no hard limit.' : '');
    const sample = next[0];
    setPreview({
      title: title || sample?.name || 'shared file',
      desc: (caption || 'shared from silk harbor prism') + ' · ' + pretty(sample?.size || 0),
    });
  };

  const remove = (i: number) => setFiles(files.filter((_, idx) => idx !== i));

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setLinks([]);
    try {
      const results = [];
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: caption || undefined,
          color: accent,
          cardTitle: title || file.name,
          meta: { source: 'silkharborprism', accent, sharedTitle: title || null },
        });
        if (res.ok && res.id) {
          const urls = shareUrls(res.id);
          results.push({ id: res.id, name: file.name, embed: urls.embed });
        }
      }
      setLinks(results);
      setFiles([]);
      setTitle('');
      setCaption('');
      setPreview(null);
    } finally {
      setBusy(false);
    }
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(''), 1600);
    } catch {}
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 19 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">silk harbor prism</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-3">calm docks. refracted light.</h1>
          <p className="text-neutral-400 text-base mb-8 max-w-xl leading-relaxed">
            A refined surface for local files. Shared title and accent, staggered Apple springs, live Discord preview. Soft size warnings only — never hard limits. Every share link ships with a polished embed.
          </p>

          <motion.label
            whileHover={{ y: -2 }}
            className="block cursor-pointer rounded-[30px] glass p-11 mb-6 border border-dashed border-white/12 hover:border-[#0A84FF]/40 transition"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
          >
            <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} disabled={busy} />
            <p className="text-white font-medium text-lg">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'drop files into the harbor'}</p>
            <p className="text-sm text-neutral-500 mt-2">publishes to the public shares table. Discord unfurls cleanly on /s/ links.</p>
          </motion.label>

          {warn && <p className="text-sm text-amber-300/90 mb-4">{warn}</p>}

          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 mb-6">
                {files.map((f, i) => (
                  <motion.div
                    key={f.name + i}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: i * 0.045, type: 'spring', stiffness: 150, damping: 17 }}
                    className="flex items-center justify-between rounded-2xl glass px-4 py-3 text-sm border border-white/5"
                  >
                    <span className="truncate text-white">{f.name}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-neutral-500 text-xs">{pretty(f.size)}</span>
                      <button onClick={() => remove(i)} className="text-neutral-400 hover:text-white text-xs">remove</button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-xs text-neutral-500 mb-2 block">shared title</label>
              <input
                value={title}
                onChange={(e) => { setTitle(e.target.value); if (files[0]) setPreview({ title: e.target.value || files[0].name, desc: (caption || 'shared from silk harbor prism') + ' · ' + pretty(files[0].size) }); }}
                placeholder="harbor title"
                className="w-full rounded-2xl glass px-4 py-3 text-sm text-white placeholder:text-neutral-600 outline-none focus:ring-1 focus:ring-[#0A84FF]/40"
              />
            </div>
            <div>
              <label className="text-xs text-neutral-500 mb-2 block">caption</label>
              <input
                value={caption}
                onChange={(e) => { setCaption(e.target.value); if (files[0]) setPreview({ title: title || files[0].name, desc: (e.target.value || 'shared from silk harbor prism') + ' · ' + pretty(files[0].size) }); }}
                placeholder="quiet note"
                className="w-full rounded-2xl glass px-4 py-3 text-sm text-white placeholder:text-neutral-600 outline-none focus:ring-1 focus:ring-[#0A84FF]/40"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="text-xs text-neutral-500 mb-3 block">accent</label>
            <div className="flex gap-2">
              {ACCENTS.map((c) => (
                <button
                  key={c}
                  onClick={() => setAccent(c)}
                  className={`w-8 h-8 rounded-full transition ${accent === c ? 'ring-2 ring-white/60 ring-offset-2 ring-offset-[#0b0b0d]' : 'opacity-70 hover:opacity-100'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          {preview && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl glass p-5 border border-white/8 max-w-md"
            >
              <p className="text-[10px] uppercase tracking-wider text-neutral-500 mb-2">live discord preview</p>
              <div className="flex gap-3">
                <div className="w-1 rounded-full" style={{ background: accent }} />
                <div>
                  <p className="text-sm font-medium text-white">{preview.title}</p>
                  <p className="text-xs text-neutral-400 mt-1">{preview.desc}</p>
                  <p className="text-[10px] text-neutral-600 mt-2">rankvault</p>
                </div>
              </div>
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? 'settling…' : 'publish shares'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-10 space-y-3"
              >
                <h2 className="text-lg font-medium">discord-ready links</h2>
                {links.map((l) => (
                  <div key={l.id} className="rounded-2xl glass p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{l.name}</p>
                      <p className="text-xs text-[#0A84FF] truncate mt-0.5">{l.embed}</p>
                    </div>
                    <button
                      onClick={() => copy(l.embed)}
                      className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 transition"
                    >
                      {copied === l.embed ? 'copied' : 'copy'}
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-16 text-center text-xs text-neutral-600">prior features preserved. this is simply another quiet surface.</p>
        </motion.div>
      </div>
    </div>
  );
}
