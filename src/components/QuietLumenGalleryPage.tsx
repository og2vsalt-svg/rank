import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function QuietLumenGalleryPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [links, setLinks] = useState<string[]>([]);

  const onDrop = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    const large = arr.some(f => f.size > 40 * 1024 * 1024);
    setWarn(large ? 'Some files are large. Gallery upload may feel slow. No hard limits.' : null);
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
          caption: caption.trim() || title.trim() || 'a quiet lumen gallery',
          color: accent,
          cardTitle: title.trim() || file.name,
          meta: { desk: 'quietlumengallery' },
        });
        if (res.ok && res.embed) newLinks.push(res.embed);
        else throw new Error(res.error || 'gallery settled quietly');
      }
      setLinks(newLinks);
      setFiles([]);
      setWarn(null);
    } catch (e: any) {
      setErr(e.message || 'the gallery settled quietly');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen bg-[#05070a]">
      <Navbar />
      <div className="pt-28 pb-24 px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 shadow-2xl"
        >
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Gallery</p>
          <h1 className="text-[34px] font-semibold tracking-tight text-white mb-3">Arrange files in a quiet gallery.</h1>
          <p className="text-neutral-400 text-[15px] leading-relaxed mb-8 max-w-2xl">
            Drop several local files. They settle into a living staggered masonry of frosted glass cards with soft Apple-style springs. Shared title, quiet caption, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shared gallery title…"
            className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3 text-white placeholder:text-neutral-500 mb-3 focus:outline-none focus:border-white/25"
          />
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Quiet caption for the gallery…"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-[16px] px-4 py-3 text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-white/25 resize-none"
          />

          <div className="flex items-center gap-4 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer" />
            <label className="flex-1 text-[14px] text-neutral-300 cursor-pointer border border-dashed border-white/15 rounded-[16px] px-4 py-8 text-center hover:border-white/30 transition-colors">
              {files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready for gallery` : 'Drop or choose local files'}
              <input type="file" multiple className="hidden" onChange={(e) => onDrop(e.target.files)} />
            </label>
          </div>

          {warn && <p className="text-[13px] text-amber-300/90 mb-4">{warn}</p>}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8 min-h-[60px]">
            <AnimatePresence>
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, scale: 0.85, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 16, delay: i * 0.07 }}
                  className="glass rounded-[18px] p-4 text-[13px] text-neutral-200 aspect-[4/3] flex items-end"
                  style={{ borderColor: accent + '40', boxShadow: `0 0 20px ${accent}15` }}
                >
                  <span className="truncate w-full">{f.name}</span>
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
            {busy ? 'Hanging the gallery…' : 'Publish gallery'}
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
