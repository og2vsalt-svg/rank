import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenQuietSharePage() {
  const { navigate } = useRouter();
  const [caption, setCaption] = useState('');
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = useCallback((f: File | null) => {
    setFile(f);
    if (f && f.size > 40_000_000) {
      setWarn('Large file — publishing may take a moment. Soft warning only, no hard limit.');
    } else {
      setWarn(null);
    }
  }, []);

  const publish = async () => {
    if (!file || busy) return;
    setBusy(true);
    try {
      const res = await publishLocalFile(file, {
        caption: caption || file.name,
        color: accent,
        cardTitle: caption || 'Quiet share',
        meta: { desk: 'lumenquietshare', note: note || undefined },
      });
      if (res.ok && res.id) {
        setLink(shareUrls(res.id).app);
      }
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
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-16 w-72 h-72 bg-[#0A84FF]/5 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Quiet Share</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">One file. Quietly shared.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop a local file into a refined quiet desk. Soft Apple spring lift on the card, living accent, optional note. Soft size warnings only — never hard limits. The published link carries polished Discord embeds and lands in the public database.
          </p>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Quiet note (optional)"
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/30');
              if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            {file ? (
              <div className="text-white text-[15px]">
                <div className="font-medium">{file.name}</div>
                <div className="text-[13px] text-neutral-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
              </div>
            ) : (
              <>
                <p className="text-neutral-300 text-[15px]">Drop a file or click to select</p>
                <p className="text-[13px] text-neutral-500 mt-1">Any type · soft warnings only</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-10 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.015 }}
            onClick={publish}
            disabled={busy || !file}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling the share…' : 'Publish quietly'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-4 rounded-2xl bg-black/40 border border-white/5"
              >
                <p className="text-sm text-neutral-400 mb-2">Published (Discord-ready):</p>
                <button
                  onClick={() => navigate('share', link.split('/').pop() || '')}
                  className="text-sm text-blue-400 truncate text-left hover:underline w-full"
                >
                  {link}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
