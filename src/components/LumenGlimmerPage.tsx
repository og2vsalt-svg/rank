import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenGlimmerPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large glimmer — may feel slower while publishing. No hard limits.' : null);
    setFiles((p) => [...p, ...arr].slice(0, 14));
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const newLinks: string[] = [];
    try {
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: title || file.name,
          color: accent,
          cardTitle: title || 'Glimmer piece',
          meta: { desk: 'lumenglimmer', collection: title || 'untitled' },
        });
        if (res.ok && res.id) newLinks.push(shareUrls(res.id).app);
      }
      setLinks(newLinks);
    } catch (e) {
      console.error(e);
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[44px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-28 -right-28 w-80 h-80 bg-[#FF9F0A]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Glimmer</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Tiny sparks of light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a quiet glimmer. Each piece catches a soft spark with gentle Apple spring motion. Soft size warnings only — never hard limits. Polished Discord embeds on every published link. Distinct sparkling arrangement, human-crafted.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Glimmer title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FF9F0A]/40 transition"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF9F0A]/25'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/25')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/25');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#FF9F0A]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to catch a spark</p>
            <p className="text-[13px] text-neutral-500 mt-1">Any type · soft warnings only</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-6">
              <p className="text-[13px] text-neutral-500 mb-3">{files.length} piece{files.length === 1 ? '' : 's'}</p>
              <div className="flex flex-col gap-2">
                <AnimatePresence>
                  {files.map((f, i) => (
                    <motion.div
                      key={f.name + i}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ type: 'spring', stiffness: 110, damping: 16, delay: i * 0.03 }}
                      className="flex items-center gap-3 bg-black/40 border border-white/5 rounded-2xl px-4 py-2.5"
                    >
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                      <span className="text-[14px] text-white truncate flex-1">{f.name}</span>
                      <button onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} className="text-neutral-400 hover:text-white text-sm">×</button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Catching sparks…' : 'Publish glimmer'}
          </motion.button>

          {links.length > 0 && (
            <div className="mt-6 space-y-2">
              <p className="text-sm text-neutral-400">Published links (Discord-ready):</p>
              {links.map((l, i) => (
                <button key={i} onClick={() => navigate('share', l.split('/').pop() || '')} className="text-xs text-blue-400 block truncate text-left">{l}</button>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
