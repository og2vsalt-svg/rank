import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenSharePage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [title, setTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; link: string; warn?: string } | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (file && !title) setTitle(file.name.replace(/\.[^.]+$/, ''));
  }, [file, title]);

  const choose = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setError('');
    setTitle(f.name.replace(/\.[^.]+$/, ''));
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
      caption: caption.trim() || undefined,
      color: accent,
      cardTitle: title.trim() || file.name,
      meta: { desk: 'lumenshare' },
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

  const sizeMb = file ? (file.size / 1024 / 1024).toFixed(1) : '0';
  const isLarge = file && file.size > 40 * 1024 * 1024;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-2">lumen share</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">One file. One polished link.</h1>
          <p className="text-neutral-400 text-sm mt-3 max-w-md mx-auto">Drop a local file, shape the Discord card live, and publish. Soft size warnings only. No hard limits.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 100, damping: 18 }}
            className="glass rounded-[32px] p-6 md:p-8"
          >
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files[0]) choose(e.dataTransfer.files[0]);
              }}
              className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
            >
              <input ref={inputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && choose(e.target.files[0])} />
              {file ? (
                <div>
                  {preview && <img src={preview} alt="" className="mx-auto mb-3 w-28 h-28 object-cover rounded-2xl" />}
                  <p className="text-white text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{sizeMb} MB</p>
                </div>
              ) : (
                <p className="text-neutral-300 text-sm">Drop a file or click to choose</p>
              )}
            </div>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-3 focus:outline-none focus:border-[#0A84FF]/40"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption for the Discord embed"
              rows={3}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
            />

            <div className="flex items-center gap-3 mb-5">
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
              <span className="text-xs text-neutral-500">Accent</span>
            </div>

            {isLarge && (
              <p className="text-xs text-amber-300/80 mb-4">large file — may feel slow while uploading. nothing is blocked.</p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={publish}
              disabled={!file || busy}
              className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
              style={{ background: accent }}
            >
              {busy ? 'publishing…' : 'publish & copy link'}
            </motion.button>

            <AnimatePresence>
              {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
              {result && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 glass rounded-2xl p-4">
                  <p className="text-xs text-neutral-500 mb-1">link copied — Discord embed ready</p>
                  <p className="text-sm text-[#0A84FF] break-all mb-2">{result.link}</p>
                  {result.warn && <p className="text-xs text-amber-300/70 mb-2">{result.warn}</p>}
                  <button onClick={() => navigate('share', result.id)} className="text-xs text-white underline">view share</button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 100, damping: 18 }}
            className="glass rounded-[32px] p-6 flex flex-col"
          >
            <p className="text-xs text-neutral-500 mb-3">live Discord preview</p>
            <div className="flex-1 rounded-2xl overflow-hidden border border-white/10 bg-black/40" style={{ minHeight: 220 }}>
              {preview ? (
                <img src={preview} alt="" className="w-full h-40 object-cover" />
              ) : (
                <div className="h-40 grid place-items-center text-neutral-600 text-xs">image preview</div>
              )}
              <div className="p-4">
                <div className="h-1.5 w-16 rounded-full mb-3" style={{ background: accent }} />
                <p className="text-sm font-semibold text-white truncate">{title || 'Shared file'}</p>
                <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{caption || 'Drop a file to shape the card.'}</p>
                <p className="text-[10px] text-neutral-600 mt-3">rankvault · {sizeMb} MB</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
