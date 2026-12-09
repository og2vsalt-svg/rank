import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietLumenBloomPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [links, setLinks] = useState<string[]>([]);

  const onDrop = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    const large = arr.some(f => f.size > 40 * 1024 * 1024);
    setWarn(large ? 'Some files are large. Upload may feel slow. No hard limits.' : null);
  };

  const publishAll = async () => {
    if (!files.length) return setErr('drop at least one local file');
    setBusy(true);
    setErr('');
    setLinks([]);
    const newLinks: string[] = [];
    try {
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || title.trim() || 'a quiet lumen bloom',
          color: accent,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'quietlumenbloom' },
        });
        if (res.ok && res.embed) newLinks.push(res.embed);
        else throw new Error(res.error || 'bloom faded');
      }
      setLinks(newLinks);
      setFiles([]);
      setWarn(null);
    } catch (e: any) {
      setErr(e.message || 'the bloom settled quietly');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen bg-[#05070a]">
      <Navbar />
      <div className="pt-28 pb-24 px-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="glass rounded-[32px] p-8 md:p-10 shadow-2xl"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Bloom</p>
          <h1 className="text-[32px] font-semibold tracking-tight text-white mb-3">Let files bloom quietly.</h1>
          <p className="text-neutral-400 text-[15px] leading-relaxed mb-8">
            Drop several local files. They open into a living bloom of frosted glass petals with staggered Apple-style springs. Shared title, quiet caption, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared title…"
            className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3 text-white placeholder:text-neutral-500 mb-3 focus:outline-none focus:border-white/25"
          />
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Quiet caption…"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3 text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/25 resize-none"
          />

          <div className="flex items-center gap-4 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer" />
            <label className="flex-1 text-[14px] text-neutral-300 cursor-pointer border border-dashed border-white/15 rounded-[16px] px-4 py-6 text-center hover:border-white/30 transition-colors">
              {files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop or choose local files'}
              <input type="file" multiple className="hidden" onChange={(e) => onDrop(e.target.files)} />
            </label>
          </div>

          {warn && <p className="text-[13px] text-amber-300/90 mb-4">{warn}</p>}

          <div className="flex flex-wrap gap-2 mb-6 min-h-[40px]">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 18, delay: i * 0.05 }}
                  className="glass px-3 py-1.5 rounded-full text-[12px] text-neutral-200"
                  style={{ borderColor: accent + '55' }}
                >
                  {f.name}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={publishAll}
            disabled={busy || !files.length}
            className="w-full rounded-[18px] py-4 text-[15px] font-medium text-white disabled:opacity-40 shadow-lg"
            style={{ background: accent }}
          >
            {busy ? 'Blooming…' : 'Publish bloom'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-2"
              >
                {links.map((l) => (
                  <a key={l} href={l} className="block text-[13px] break-all" style={{ color: accent }}>
                    {l}
                  </a>
                ))}
              </motion.div>
            )}
            {err && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-[13px] text-red-400">{err}</motion.p>}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
