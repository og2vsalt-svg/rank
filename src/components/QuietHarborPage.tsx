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

export default function QuietHarborPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState('');
  const [links, setLinks] = useState<{ id: string; name: string; embed: string }[]>([]);
  const [copied, setCopied] = useState('');

  const onFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next = [...files, ...Array.from(list)];
    setFiles(next);
    const big = next.some((f) => f.size > 40 * 1024 * 1024);
    setWarn(big ? 'large drop — the browser may feel slow while it encodes and sends. no hard limit.' : '');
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
          cardTitle: file.name,
          meta: { source: 'quietharbor', accent },
        });
        if (res.ok && res.id) {
          const urls = shareUrls(res.id);
          results.push({ id: res.id, name: file.name, embed: urls.embed });
        }
      }
      setLinks(results);
      setFiles([]);
      setCaption('');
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
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        >
          <p className="text-[#0A84FF] text-sm font-medium mb-2 tracking-wide">quiet harbor</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-3">drop, accent, share.</h1>
          <p className="text-neutral-400 text-base mb-8 max-w-xl leading-relaxed">
            A refined surface for local files. Soft size notes only. Every link ships with a polished Discord embed.
          </p>

          <motion.label
            whileHover={{ y: -2 }}
            className="block cursor-pointer rounded-[28px] glass p-10 mb-6 border border-dashed border-white/15 hover:border-[#0A84FF]/40 transition"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
          >
            <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} disabled={busy} />
            <p className="text-white font-medium text-lg">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'drop files here'}</p>
            <p className="text-sm text-neutral-500 mt-2">lands in the public shares table. Discord unfurls cleanly.</p>
          </motion.label>

          {warn && <p className="text-sm text-amber-300/90 mb-4">{warn}</p>}

          {files.length > 0 && (
            <div className="space-y-2 mb-6">
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between rounded-2xl glass px-4 py-3 text-sm">
                  <span className="truncate text-white">{f.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-neutral-500 text-xs">{pretty(f.size)}</span>
                    <button onClick={() => remove(i)} className="text-neutral-400 hover:text-white text-xs">remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mb-6">
            <label className="text-xs text-neutral-500 mb-2 block">caption (optional)</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="a quiet note for the share"
              className="w-full rounded-2xl glass px-4 py-3 text-sm text-white placeholder:text-neutral-600 outline-none focus:ring-1 focus:ring-[#0A84FF]/40"
            />
          </div>

          <div className="mb-8">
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

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? 'publishing…' : 'publish shares'}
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

          <p className="mt-16 text-center text-xs text-neutral-600">prior desks and surfaces remain exactly as they were.</p>
        </motion.div>
      </div>
    </div>
  );
}
