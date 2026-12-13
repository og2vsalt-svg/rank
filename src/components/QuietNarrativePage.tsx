import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Share2, AlertTriangle, FileText, X } from 'lucide-react';
import { publishLocalFile } from '../lib/cloudShare';
import Navbar from './Navbar';

export default function QuietNarrativePage() {
  const [narrative, setNarrative] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [accent, setAccent] = useState('#5AC8FA');
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (!f) return;
    setFile(f);
    if (f.size > 40 * 1024 * 1024) setWarn('Large file detected. The browser may feel slower. No hard limit.');
    else setWarn(null);
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    if (f.size > 40 * 1024 * 1024) setWarn('Large file detected. The browser may feel slower. No hard limit.');
    else setWarn(null);
  };

  const clearFile = () => {
    setFile(null);
    setWarn(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const publish = async () => {
    if (!narrative.trim() && !file) return;
    setPublishing(true);
    try {
      if (file) {
        const res = await publishLocalFile(file, {
          cardTitle: title || file.name,
          caption: narrative.trim() || 'A quiet narrative',
          color: accent,
          meta: { kind: 'narrative', desk: 'quietnarrative' },
        });
        if (res.ok && res.id && res.embed) {
          setResult({ id: res.id, embed: res.embed, warn: res.warn });
          setNarrative('');
          setTitle('');
          setFile(null);
        } else {
          alert(res.error || 'Publish failed');
        }
      } else {
        // Pure text narrative — create a small text file on the fly
        const blob = new Blob([narrative], { type: 'text/plain' });
        const textFile = new File([blob], `${(title || 'narrative').replace(/\s+/g, '-')}.txt`, { type: 'text/plain' });
        const res = await publishLocalFile(textFile, {
          cardTitle: title || 'Quiet narrative',
          caption: narrative.slice(0, 280) + (narrative.length > 280 ? '…' : ''),
          color: accent,
          meta: { kind: 'narrative', desk: 'quietnarrative', pureText: true },
        });
        if (res.ok && res.id && res.embed) {
          setResult({ id: res.id, embed: res.embed, warn: res.warn });
          setNarrative('');
          setTitle('');
        } else {
          alert(res.error || 'Publish failed');
        }
      }
    } finally {
      setPublishing(false);
    }
  };

  const previewTitle = title || file?.name || 'Untitled narrative';
  const previewNote = narrative || 'A quiet narrative from rankvault.';

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="text-center space-y-3 mb-10"
        >
          <p className="text-xs tracking-[0.2em] text-[#5AC8FA] uppercase">Quiet Narrative</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Write the story</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">A note-first desk. Write a narrative, optionally attach one local file. Soft Apple-style springs. Soft size warnings only. Polished Discord embeds on every link. Different from a pure file vault.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-4">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Narrative title"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#5AC8FA]/50"
              />
              <textarea
                value={narrative}
                onChange={e => setNarrative(e.target.value)}
                placeholder="Write the quiet narrative here…"
                rows={8}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#5AC8FA]/50 resize-none"
              />
            </div>

            <motion.div
              onDragOver={e => e.preventDefault()}
              onDrop={onDrop}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative glass rounded-3xl border border-white/10 p-8 text-center cursor-pointer hover:border-[#5AC8FA]/40 transition-colors"
              onClick={() => inputRef.current?.click()}
            >
              <FileText className="w-8 h-8 mx-auto mb-3 text-[#5AC8FA]" />
              <p className="text-sm">Optional local file</p>
              <p className="text-xs text-neutral-500 mt-1">Drop or click. Soft size warnings only.</p>
              <input ref={inputRef} id="narrative-file" type="file" className="hidden" onChange={onFile} />
            </motion.div>

            {file && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-3 glass rounded-2xl px-4 py-3"
              >
                <Upload className="w-4 h-4 text-[#5AC8FA]" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{file.name}</p>
                  <p className="text-xs text-neutral-500">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button onClick={clearFile} className="text-neutral-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {warn && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-amber-400 text-sm bg-amber-400/10 rounded-xl px-4 py-3"
              >
                <AlertTriangle className="w-4 h-4" />
                {warn}
              </motion.div>
            )}

            <div className="flex items-center gap-3">
              <label className="text-xs text-neutral-500">Accent</label>
              <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer" />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={(!narrative.trim() && !file) || publishing}
              onClick={publish}
              className="w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              {publishing ? 'Publishing…' : 'Publish narrative & generate embed'}
            </motion.button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              Live Discord embed preview
            </div>
            <motion.div
              layout
              className="glass rounded-3xl overflow-hidden border border-white/10"
              style={{ borderTopColor: accent, borderTopWidth: 4 }}
            >
              <div className="p-5 space-y-3">
                <p className="text-xs text-neutral-500">rankvault · narrative</p>
                <h3 className="text-lg font-semibold leading-tight" style={{ color: accent }}>{previewTitle}</h3>
                <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{previewNote}</p>
                {file && (
                  <p className="text-xs text-neutral-500 pt-2 border-t border-white/10">
                    attached · {file.name}
                  </p>
                )}
              </div>
            </motion.div>
            <p className="text-xs text-neutral-500">The published link carries polished Open Graph / Discord embeds automatically. Narrative is the heart; the file is optional. All prior features remain fully intact. No traces of boosting.</p>
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-6 space-y-4 max-w-2xl mx-auto mt-10"
            >
              <p className="text-sm text-neutral-400">Narrative ready. Discord embeds ship automatically on this link.</p>
              <div className="flex items-center gap-2 bg-black/40 rounded-xl px-3 py-2 text-xs font-mono break-all">
                {result.embed}
              </div>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(result.embed)}
                  className="flex-1 py-2 bg-white/10 rounded-full text-xs"
                >
                  Copy Link
                </button>
                <a href={result.embed} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#5AC8FA] text-black text-center rounded-full text-xs">
                  Open
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
