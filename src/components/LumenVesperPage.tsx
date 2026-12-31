import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenVesperPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ link: string; warn?: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onSelect = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    const urls = arr.map(f => f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
    setPreviews(prev => [...prev, ...urls]);
    setResults([]);
    setError(null);
  }, []);

  const publishAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError(null);
    const out: { link: string; warn?: string; name: string }[] = [];
    for (const file of files) {
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'lumenvvesper' },
        });
        if (res.ok && res.id) {
          out.push({ link: shareUrls(res.id).app, warn: res.warn || undefined, name: file.name });
        } else {
          setError(res.error || 'could not publish');
          break;
        }
      } catch (e: any) {
        setError(e?.message || 'error');
        break;
      }
    }
    setResults(out);
    setBusy(false);
  };

  const large = files.some(f => f.size > 40 * 1024 * 1024);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 text-center relative overflow-hidden"
        >
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#FF9F0A]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Vesper</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet evening.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a refined evening desk. Each rises with staggered Apple spring lifts and soft warm glows. Shared caption, living accent. Soft size warnings only — never hard limits. Polished Discord embeds on every published link. Distinct vesper arrangement, human-crafted.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF9F0A]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/40');
              if (e.dataTransfer.files.length) onSelect(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 mb-6 cursor-pointer hover:border-[#FF9F0A]/30 transition bg-black/20"
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onSelect(e.target.files)}
            />
            <p className="text-neutral-300 text-[15px]">Drop files for the evening</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
          </div>

          {files.length > 0 && (
            <div className="flex flex-wrap gap-4 justify-center mb-6">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 50, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 17, delay: i * 0.07 }}
                  className="w-36 glass rounded-2xl p-3 border border-white/5"
                >
                  {previews[i] ? (
                    <img src={previews[i]!} alt="" className="w-full h-24 object-cover rounded-xl mb-2" />
                  ) : (
                    <div className="w-full h-24 bg-black/30 rounded-xl mb-2 grid place-items-center text-[10px] text-neutral-500">file</div>
                  )}
                  <p className="text-[11px] text-neutral-300 truncate">{f.name}</p>
                  <p className="text-[10px] text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                </motion.div>
              ))}
            </div>
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional evening caption for Discord"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FF9F0A]/40 transition resize-none"
          />

          <div className="flex items-center justify-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Warm accent</span>
          </div>

          {large && <p className="text-[13px] text-amber-300/80 mb-5">Large drop. The browser may feel slow while it sends. No hard limit.</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy || !files.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : files.length ? `Publish ${files.length} to evening` : 'Drop files first'}
          </motion.button>

          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3 text-left"
              >
                {results.map((r, i) => (
                  <div key={i} className="glass rounded-2xl p-4">
                    <p className="text-sm text-white mb-1">{r.name} published. Discord embed ready.</p>
                    {r.warn && <p className="text-xs text-amber-300 mb-1">{r.warn}</p>}
                    <button
                      onClick={() => navigate('share', r.link.split('/').pop() || '')}
                      className="text-xs text-[#FF9F0A] break-all text-left"
                    >
                      {r.link}
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
