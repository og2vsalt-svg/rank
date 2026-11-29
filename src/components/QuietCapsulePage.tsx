import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietCapsulePage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [title, setTitle] = useState('Quiet Capsule');
  const [caption, setCaption] = useState('Sealed with quiet care.');
  const [accent, setAccent] = useState('#64D2FF');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ name: string; id: string; warn?: string; url: string; size: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((list: FileList | File[]) => {
    setFiles(Array.from(list));
  }, []);

  const publish = useCallback(async () => {
    if (!note.trim() && files.length === 0) {
      setError('write a note or attach a file');
      return;
    }
    setUploading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    const newResults: typeof results = [];
    const toPublish = files.length ? files : [new File([note], 'capsule.txt', { type: 'text/plain' })];

    for (let i = 0; i < toPublish.length; i++) {
      const file = toPublish[i];
      setProgress(Math.round(((i + 0.5) / toPublish.length) * 100));
      try {
        const pub = await publishLocalFile(file, {
          caption: caption || note.slice(0, 280),
          cardTitle: title || file.name,
          color: accent,
          meta: { note: note || null },
        });
        if (pub.ok && pub.id) {
          const urls = shareUrls(pub.id);
          newResults.push({
            name: file.name,
            id: pub.id,
            warn: pub.warn || undefined,
            url: urls.embed,
            size: file.size,
          });
        } else {
          setError(pub.error || 'publish failed');
        }
      } catch (e: any) {
        setError(e?.message || 'error');
      }
    }
    setResults(newResults);
    setUploading(false);
    setProgress(100);
    if (files.length) await addFiles(files, 'quietcapsule');
  }, [note, files, title, caption, accent, addFiles]);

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
          <p className="text-[#64D2FF] text-sm tracking-wide mb-3">quiet capsule</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 leading-[1.05]">seal a quiet moment.</h1>
          <p className="text-neutral-400 text-base max-w-xl mx-auto">Write a note, optionally attach local files, shape the Discord embed, then publish. Each lands as a permanent Discord-ready link. Soft size warnings only — no hard limits.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-6 space-y-5 mb-8">
          <div>
            <label className="block text-xs text-neutral-500 mb-1">embed title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40" />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">caption</label>
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={2} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40 resize-none" />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">note</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={5} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#64D2FF]/40 resize-none" placeholder="write freely…" />
          </div>
          <div className="flex items-center gap-4">
            <label className="text-xs text-neutral-500">accent</label>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-lg border border-white/10 cursor-pointer" />
            <span className="text-sm text-neutral-400">{accent}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => inputRef.current?.click()} className="px-4 py-2 rounded-full bg-white/10 text-sm hover:bg-white/15 transition">attach files</button>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && handleFiles(e.target.files)} />
            {files.length > 0 && <span className="text-xs text-neutral-400">{files.length} file{files.length > 1 ? 's' : ''}</span>}
          </div>
          <button
            onClick={publish}
            disabled={uploading}
            className="w-full py-3 rounded-full text-black font-medium text-sm transition disabled:opacity-50"
            style={{ background: accent }}
          >
            {uploading ? `sealing… ${progress}%` : 'publish capsule'}
          </button>
        </motion.div>

        {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-red-400 mb-6">{error}</motion.p>}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <p className="text-sm text-neutral-400 text-center">permanent Discord-ready links</p>
              {results.map((r, i) => (
                <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-neutral-500">{prettySize(r.size)} {r.warn && `\u2022 ${r.warn}`}</p>
                  </div>
                  <button onClick={() => navigator.clipboard.writeText(r.url)} className="px-3 py-1.5 rounded-full text-xs text-white" style={{ background: accent }}>copy</button>
                </motion.div>
              ))}
              <button onClick={() => navigate('home')} className="block mx-auto mt-4 text-sm text-neutral-500 hover:text-white">\u2190 back home</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
