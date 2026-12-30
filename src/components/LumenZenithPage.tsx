import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenZenithPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FF2D55');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large zenith — may ascend more slowly. Soft note only, no hard limits.' : null);
    setFiles((p) => [...p, ...arr]);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const newLinks: string[] = [];
    try {
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: caption || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'lumzenith', type: 'zenith' },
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
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 75, damping: 18 }}
          className="glass rounded-[50px] p-10 md:p-14 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-40 -right-40 w-[30rem] h-[30rem] bg-[#FF2D55]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-3" style={{ color: accent }}>Lumen Zenith</p>
          <h1 className="text-5xl font-semibold tracking-tight mb-4 text-white">Ascend the zenith.</h1>
          <p className="text-neutral-400 text-[16px] leading-relaxed mb-10">
            Drop local files onto a refined apex desk. Each file rises with staggered Apple spring lifts and living accent. Shared caption, soft size warnings only — never hard limits. Polished Discord embeds on every link. Distinct zenith arrangement, human-crafted.
          </p>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Zenith caption (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-3xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#FF2D55]/40 transition"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF2D55]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF2D55]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF2D55]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-[40px] p-12 text-center mb-6 cursor-pointer hover:border-[#FF2D55]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[16px]">Drop files to ascend</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-6 space-y-2">
              {files.map((f, i) => (
                <div key={i} className="flex justify-between text-sm text-neutral-400">
                  <span className="truncate">{f.name}</span>
                  <button onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} className="text-xs text-red-400">remove</button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Zenith accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-6">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={busy || !files.length}
            className="w-full rounded-3xl py-5 text-[16px] font-medium text-white disabled:opacity-40 transition shadow-2xl"
            style={{ background: accent }}
          >
            {busy ? 'Ascending…' : 'Publish zenith'}
          </motion.button>

          {links.length > 0 && (
            <div className="mt-8 space-y-3">
              <p className="text-sm text-neutral-400">Ascended links (Discord-ready):</p>
              {links.map((l, i) => (
                <button key={i} onClick={() => navigate('share', l.split('/').pop() || '')} className="text-sm text-pink-400 block truncate text-left hover:underline">{l}</button>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
