import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function DawnNotePage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [title, setTitle] = useState('Dawn Note');
  const [caption, setCaption] = useState('A quiet thought at first light.');
  const [accent, setAccent] = useState('#FF9F0A');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ id: string; url: string; warn?: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File | null) => {
    setFile(f);
    setError(null);
  }, []);

  const publish = useCallback(async () => {
    if (!note.trim() && !file) {
      setError('write a note or attach a file');
      return;
    }
    setUploading(true);
    setError(null);
    setProgress(10);

    try {
      let pub;
      if (file) {
        await addFiles([file], 'dawnnote');
        setProgress(40);
        pub = await publishLocalFile(file, {
          caption: note || caption,
          cardTitle: title || file.name,
          color: accent,
          meta: { note: note || null },
        });
      } else {
        // pure text note as a small text file
        const blob = new Blob([note], { type: 'text/plain' });
        const textFile = new File([blob], `${title || 'dawn-note'}.txt`, { type: 'text/plain' });
        setProgress(40);
        pub = await publishLocalFile(textFile, {
          caption: note,
          cardTitle: title,
          color: accent,
          meta: { note },
        });
      }
      setProgress(90);
      if (pub.ok && pub.id) {
        const urls = shareUrls(pub.id);
        setResult({
          id: pub.id,
          url: urls.embed,
          warn: pub.warn || undefined,
          name: title || file?.name || 'Dawn Note',
        });
      } else {
        setError(pub.error || 'could not publish');
      }
    } catch (e: any) {
      setError(e?.message || 'something quiet went wrong');
    } finally {
      setUploading(false);
      setProgress(100);
    }
  }, [note, title, caption, accent, file, addFiles]);

  const prettySize = (n: number) => {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-12"
        >
          <p className="text-[#FF9F0A] text-sm tracking-wide mb-3">dawn note</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 leading-[1.05]">a quiet thought.<br />shared with first light.</h1>
          <p className="text-neutral-400 text-base max-w-xl mx-auto leading-relaxed">Write a note, optionally attach a local file, shape the Discord embed, then publish. It lands in the share database as a permanent Discord-ready link. Soft size warnings only — no hard limits, no boosting. Apple-style springs on frosted glass.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="glass rounded-3xl p-6 space-y-4"
          >
            <label className="block text-xs text-neutral-500">title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A]/40"
            />
            <label className="block text-xs text-neutral-500">note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={5}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A]/40 resize-none"
              placeholder="What is on your mind at dawn?"
            />
            <label className="block text-xs text-neutral-500">accent</label>
            <div className="flex items-center gap-3">
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer border border-white/10" />
              <span className="text-sm text-neutral-400">{accent}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.04 }}
            className="flex flex-col justify-center"
          >
            <div className="w-full rounded-2xl overflow-hidden" style={{ background: '#2b2d31', borderLeft: `4px solid ${accent}` }}>
              <div className="p-4">
                <div className="text-white font-semibold text-sm mb-1 truncate">{title || 'Dawn Note'}</div>
                <div className="text-[#dcddde] text-xs leading-relaxed line-clamp-4">{note || caption}</div>
                <div className="mt-3 text-[10px] text-[#a3a6aa]">rankvault • Discord-ready</div>
              </div>
            </div>
            <button
              onClick={() => inputRef.current?.click()}
              className="mt-4 text-xs text-neutral-500 hover:text-white transition self-start"
            >
              {file ? `attached: ${file.name} (${prettySize(file.size)})` : 'attach a local file (optional)'}
            </button>
            <input ref={inputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files?.[0] || null)} />
          </motion.div>
        </div>

        <motion.button
          onClick={publish}
          disabled={uploading}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3.5 rounded-full text-sm font-medium text-black transition disabled:opacity-60"
          style={{ background: accent }}
        >
          {uploading ? `publishing… ${progress}%` : 'publish dawn note'}
        </motion.button>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-red-400 mt-4">{error}</motion.p>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              className="mt-8 glass rounded-3xl p-6 text-center"
            >
              <p className="text-sm text-neutral-300 mb-2">{result.name} is live</p>
              {result.warn && <p className="text-xs text-amber-400 mb-3">{result.warn}</p>}
              <button
                onClick={() => navigator.clipboard.writeText(result.url)}
                className="px-5 py-2.5 rounded-full text-white text-xs font-medium"
                style={{ background: accent }}
              >
                copy Discord link
              </button>
              <button onClick={() => navigate('home')} className="block mt-4 text-xs text-neutral-500 hover:text-white mx-auto">← back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
