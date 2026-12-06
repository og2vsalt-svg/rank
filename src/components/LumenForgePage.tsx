import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

const ACCENTS = ['#0A84FF', '#30D158', '#FF9F0A', '#BF5AF2', '#FF375F', '#64D2FF'];

export default function LumenForgePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [drag, setDrag] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const dropped = Array.from(e.dataTransfer.files);
    setFiles(prev => [...prev, ...dropped].slice(0, 12));
  }, []);

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const total = files.reduce((s, f) => s + f.size, 0);
    setWarning(total > 20 * 1024 * 1024 ? 'Large collection. Upload may feel slow — never refused.' : '');
    const results = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: caption || title || file.name,
          author: 'lumenforge',
          cardTitle: title || 'Lumen Forge',
          color: accent,
        });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          results.push({ name: file.name, url: u.embed });
        }
      } catch {}
    }
    setLinks(results);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">lumen forge</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-4">
            forge quiet shares.
          </h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto leading-relaxed">
            Drop local files. Shape a shared title, caption, and accent. They settle with staggered Apple-style springs. Soft size warnings only — never hard limits. Every link ships with a polished Discord embed. Different from the pure file vault.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="collection title"
              className="w-full mb-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40"
            />
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="quiet caption for embeds"
              rows={3}
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40 resize-none"
            />
            <div className="flex gap-2 mt-3 justify-center">
              {ACCENTS.map(c => (
                <button
                  key={c}
                  onClick={() => setAccent(c)}
                  className="w-7 h-7 rounded-full transition-transform active:scale-90"
                  style={{ background: c, boxShadow: accent === c ? `0 0 0 2px white` : 'none' }}
                />
              ))}
            </div>
          </div>

          <div
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            className={`relative rounded-3xl border-2 border-dashed transition-all duration-300 min-h-[180px] flex flex-col items-center justify-center p-6 ${
              drag ? 'border-[#0A84FF] bg-[#0A84FF]/5' : 'border-white/15 bg-white/3'
            }`}
          >
            <p className="text-neutral-400 text-sm text-center">drop files here<br />or click to browse</p>
            <input
              type="file"
              multiple
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={e => e.target.files && setFiles(prev => [...prev, ...Array.from(e.target.files!)].slice(0, 12))}
            />
            {files.length > 0 && (
              <p className="mt-2 text-xs text-[#0A84FF]">{files.length} file{files.length > 1 ? 's' : ''}</p>
            )}
          </div>
        </div>

        {warning && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-300/90 text-sm text-center mb-6">
            {warning}
          </motion.p>
        )}

        <div className="flex justify-center mb-10">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="px-8 py-3.5 bg-white text-black rounded-full text-sm font-medium disabled:opacity-40"
          >
            {busy ? 'forging…' : 'forge & share'}
          </motion.button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              {links.map((l, i) => (
                <motion.div
                  key={l.url}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass rounded-2xl p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm text-white truncate max-w-[200px]">{l.name}</p>
                    <code className="text-xs text-[#0A84FF] break-all">{l.url}</code>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(l.url)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/10 text-white"
                  >
                    copy
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
