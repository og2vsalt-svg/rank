import { useState, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HorizonQuillPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Horizon Quill');
  const [body, setBody] = useState('A quiet thought, set in light.');
  const [caption, setCaption] = useState('Shared from the horizon.');
  const [accent, setAccent] = useState('#0A84FF');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ id: string; url: string; warn?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const wordCount = useMemo(() => body.trim().split(/\s+/).filter(Boolean).length, [body]);
  const readingTime = useMemo(() => Math.max(1, Math.round(wordCount / 200)), [wordCount]);

  const handleFile = useCallback((f: File | null) => {
    setFile(f);
    setError(null);
  }, []);

  const publish = useCallback(async () => {
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      let target: File;
      if (file) {
        target = file;
      } else {
        const note = new File([body || ' '], (title || 'horizon-quill') + '.txt', { type: 'text/plain' });
        target = note;
      }
      const pub = await publishLocalFile(target, {
        caption,
        cardTitle: title || 'Horizon Quill',
        color: accent,
        meta: { source: 'horizonquill', wordCount, readingTime },
      });
      if (pub.ok && pub.id) {
        const urls = shareUrls(pub.id);
        setResult({ id: pub.id, url: urls.embed, warn: pub.warn || undefined });
      } else {
        setError(pub.error || 'could not publish');
      }
    } catch (e: any) {
      setError(e?.message || 'publish failed');
    } finally {
      setUploading(false);
    }
  }, [file, body, title, caption, accent, wordCount, readingTime]);

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">horizon quill</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-4 leading-[1.02]">write in light.<br />share with quiet precision.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">A refined writing surface. Shape the Discord embed, write freely, optionally attach a local file. Soft size warnings only — no hard limits, no boosting. Apple-style springs on frosted glass. Prior desks remain untouched.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50"
            />
            <label className="block text-xs text-neutral-500">body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={8}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50 resize-none leading-relaxed"
              placeholder="Begin writing..."
            />
            <div className="flex justify-between text-xs text-neutral-500">
              <span>{wordCount} words</span>
              <span>~{readingTime} min read</span>
            </div>
            <label className="block text-xs text-neutral-500">caption for Discord</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50 resize-none"
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <div className="flex items-center gap-3">
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer border border-white/10" />
              <span className="text-sm text-neutral-400">{accent}</span>
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-2">optional attachment</label>
              <button
                onClick={() => inputRef.current?.click()}
                className="w-full border border-dashed border-white/20 rounded-xl px-4 py-3 text-sm text-neutral-400 hover:border-white/40 transition"
              >
                {file ? file.name : 'click to attach a local file'}
              </button>
              <input ref={inputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files?.[0] || null)} />
              {file && <p className="text-xs text-neutral-500 mt-1">{(file.size / 1024 / 1024).toFixed(1)} MB — large files may feel slow in the browser</p>}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.06 }}
            className="flex items-center justify-center"
          >
            <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Untitled'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-4">{caption || body.slice(0, 120)}</div>
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready</div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-center mb-10">
          <motion.button
            onClick={publish}
            disabled={uploading || !body.trim()}
            whileTap={{ scale: 0.97 }}
            className="px-8 py-3.5 rounded-full text-white text-sm font-medium transition disabled:opacity-50"
            style={{ background: accent }}
          >
            {uploading ? 'publishing…' : 'publish permanent link'}
          </motion.button>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-red-400 mb-6">{error}</motion.p>
        )}

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} className="glass rounded-3xl p-6 text-center">
              <p className="text-sm text-neutral-400 mb-3">permanent Discord-ready link</p>
              {result.warn && <p className="text-xs text-amber-400 mb-3">{result.warn}</p>}
              <button
                onClick={() => navigator.clipboard.writeText(result.url)}
                className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium"
              >
                copy share link
              </button>
              <p className="text-xs text-neutral-500 mt-4 truncate">{result.url}</p>
              <button onClick={() => navigate('home')} className="mt-6 text-sm text-neutral-500 hover:text-white">← back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
