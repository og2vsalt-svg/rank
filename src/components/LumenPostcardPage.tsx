import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenPostcardPage() {
  const { navigate } = useRouter();
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ link?: string; error?: string } | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFile = useCallback((f: File) => {
    setWarn(f.size > 40_000_000 ? 'Large postcard attachment — may feel slower. No hard limits.' : null);
    setFile(f);
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  }, []);

  const send = async () => {
    if (busy || (!message.trim() && !file)) return;
    setBusy(true);
    setResult(null);
    try {
      if (file) {
        const caption = message.trim() || 'A quiet postcard';
        const res = await publishLocalFile(file, {
          caption,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'lumenpostcard', message: message.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setResult({ link, error: res.error });
      } else {
        // Pure text postcard via data URL fallback or note
        const textBlob = new Blob([message.trim()], { type: 'text/plain' });
        const textFile = new File([textBlob], 'postcard.txt', { type: 'text/plain' });
        const res = await publishLocalFile(textFile, {
          caption: message.trim(),
          color: accent,
          cardTitle: 'Postcard',
          meta: { desk: 'lumenpostcard', pureText: true },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setResult({ link, error: res.error });
      }
    } catch (e: any) {
      setResult({ error: e.message });
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
          style={{ perspective: 1000 }}
        >
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-[#FF9F0A]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Lumen Postcard</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Send a quiet postcard.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Write a short message and optionally attach a local file. Soft size warnings only — never hard limits. Polished Discord embeds on every published link. Distinct message-first arrangement with staggered Apple spring lifts on frosted glass.
          </p>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your postcard message…"
            rows={5}
            className="w-full bg-black/30 border border-white/10 rounded-3xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#FF9F0A]/40 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF9F0A]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF9F0A]/30');
              if (e.dataTransfer.files[0]) addFile(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#FF9F0A]/30 transition bg-black/20"
          >
            {preview ? (
              <img src={preview} alt="" className="mx-auto max-h-40 rounded-2xl object-cover" />
            ) : file ? (
              <p className="text-neutral-300 text-sm">{file.name}</p>
            ) : (
              <>
                <p className="text-neutral-300 text-[15px]">Optional file attachment</p>
                <p className="text-neutral-500 text-sm mt-1">Drop or click — soft warnings only</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && addFile(e.target.files[0])}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Postcard accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 text-sm"
              >
                {result.link ? (
                  <button onClick={() => navigate('share', result.link!.split('/').pop() || '')} className="text-[#FF9F0A] truncate block">
                    {result.link}
                  </button>
                ) : (
                  <p className="text-red-400">{result.error}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={send}
            disabled={busy || (!message.trim() && !file)}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Sending…' : 'Send postcard'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
