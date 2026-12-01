import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenStillPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [lockPass, setLockPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; link: string; warn?: string } | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const choose = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setError('');
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  }, []);

  const publish = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    const res = await publishLocalFile(file, {
      caption: caption.trim() || file.name,
      color: accent,
      cardTitle: file.name,
      lockPass: lockPass.trim() || undefined,
      meta: { desk: 'lumenstill' },
    });
    setBusy(false);
    if (res.ok && res.id) {
      const link = shareUrls(res.id).embed;
      setResult({ id: res.id, link, warn: res.warn || undefined });
      try { await navigator.clipboard.writeText(link); } catch {}
    } else {
      setError(res.error || 'could not publish');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">lumen still</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-4 leading-tight">One luminous file.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-10">Drop a local file into a quiet surface. Optional lock. Soft size warnings only. Every link ships with polished Discord embeds.</p>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files[0]) choose(e.dataTransfer.files[0]);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-14 text-center mb-8 cursor-pointer hover:border-[#0A84FF]/50 transition-all duration-500 bg-black/20"
          >
            <input ref={inputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && choose(e.target.files[0])} />
            {file ? (
              <div>
                {preview && <img src={preview} alt="" className="mx-auto mb-4 w-36 h-36 object-cover rounded-2xl shadow-lg" />}
                <p className="text-white text-sm font-medium">{file.name}</p>
                <p className="text-xs text-neutral-500 mt-1">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
            ) : (
              <p className="text-neutral-300 text-sm">Drop a file or click to choose</p>
            )}
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional caption for the embed"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-4 mb-5">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent</span>
          </div>

          <input
            type="password"
            value={lockPass}
            onChange={(e) => setLockPass(e.target.value)}
            placeholder="Optional lock password"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#0A84FF]/40"
          />

          {file && file.size > 40 * 1024 * 1024 && (
            <p className="text-xs text-amber-300/80 mb-5">large file — may feel slow while uploading. nothing is blocked.</p>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!file || busy}
            className="w-full rounded-2xl py-4 text-sm font-medium text-white disabled:opacity-40 transition-all"
            style={{ background: accent }}
          >
            {busy ? 'publishing…' : 'publish & copy link'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-5 text-center">{error}</motion.p>}
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-7 glass rounded-2xl p-6 border border-white/5">
                <p className="text-xs text-neutral-500 mb-2">discord embed ready — link copied</p>
                <p className="text-sm text-[#0A84FF] break-all mb-3">{result.link}</p>
                {result.warn && <p className="text-xs text-amber-300/70 mb-3">{result.warn}</p>}
                <button onClick={() => navigate('share', result.id)} className="text-xs text-white underline">view share</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
