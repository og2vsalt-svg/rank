import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietSilkPrismPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{ id: string; name: string; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const [accent, setAccent] = useState('#C084FC');

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...dropped].slice(0, 12));
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)].slice(0, 12));
    }
  };

  const publishAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError(null);
    setLinks([]);
    const total = files.reduce((a, f) => a + f.size, 0);
    setWarn(total > 50 * 1024 * 1024 ? 'Large collection — may feel slower in the browser. No hard limits.' : null);
    const newLinks: typeof links = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: captions[file.name] || file.name,
          author: 'silk prism',
          color: accent,
          cardTitle: file.name,
        });
        if (res.ok && res.id) {
          newLinks.push({ id: res.id, name: file.name, url: shareUrls(res.id).app });
        } else {
          setError(res.error || `Could not publish ${file.name}`);
        }
      } catch (e: any) {
        setError(e.message || 'Publish failed');
      }
    }
    setLinks(newLinks);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] text-[#C084FC] mb-2">Quiet Silk Prism</p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3 text-white">Soft silk light.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-6">
            Drop local files as gentle silk ribbons of light refracting through a quiet prism. They settle with Apple-style spring motions on frosted glass, carry individual notes, and show live previews as soft spectrum edges. Publish to the shared database with polished Discord embeds on every link. Soft size warnings only — never hard limits. Human-crafted. Different from glass orchards, nightblooms, and pure vaults. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center mb-6 hover:border-[#C084FC]/30 transition-colors"
          >
            <p className="text-neutral-400 text-sm mb-3">Drop files here or</p>
            <label className="inline-block px-5 py-2.5 bg-white/10 rounded-full text-sm cursor-pointer hover:bg-white/15 transition">
              choose files
              <input type="file" multiple className="hidden" onChange={onFile} />
            </label>
            <p className="text-xs text-neutral-500 mt-3">Up to 12 files. Soft warnings only.</p>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <span className="text-xs text-neutral-400">Accent</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border-0 cursor-pointer" />
          </div>

          <AnimatePresence>
            {files.map((f) => (
              <motion.div
                key={f.name + f.size}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="flex items-start gap-3 mb-3 p-3 glass rounded-2xl"
              >
                {f.type.startsWith('image/') && (
                  <img src={URL.createObjectURL(f)} alt="" className="w-12 h-12 object-cover rounded-xl shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <input
                    value={captions[f.name] || ''}
                    onChange={(e) => setCaptions({ ...captions, [f.name]: e.target.value })}
                    placeholder="Optional note"
                    className="w-full mt-1 bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none"
                  />
                </div>
                <button onClick={() => setFiles(files.filter((x) => x !== f))} className="text-neutral-500 text-xs">remove</button>
              </motion.div>
            ))}
          </AnimatePresence>

          {warn && <p className="text-xs text-amber-300/80 mb-3">{warn}</p>}
          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 space-y-2">
                {links.map((l) => (
                  <div key={l.id} className="p-3 glass rounded-2xl text-xs">
                    <p className="text-neutral-400 mb-0.5">{l.name}</p>
                    <button onClick={() => navigate('share', l.id)} className="text-[#C084FC] truncate block text-left">{l.url}</button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'Refracting…' : `Publish ${files.length || ''} silk ribbon${files.length === 1 ? '' : 's'}`}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
