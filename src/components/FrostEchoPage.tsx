import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function FrostEchoPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{name: string; url: string; warn?: string}[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 50 * 1024 * 1024 ? 'frost batch is large — may feel slow while settling. no hard limit.' : null);
    setFiles(prev => [...prev, ...arr]);
  }, []);

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    const newResults = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: note || 'frost echo',
        color: accent,
        cardTitle: file.name,
        meta: { frost: true, desk: 'frostecho' },
      });
      if (res.ok && res.embed) {
        newResults.push({ name: file.name, url: res.embed, warn: res.warn || undefined });
      }
    }
    setResults(newResults);
    setBusy(false);
    setFiles([]);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-white pt-24 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16 }}
          className="text-center mb-12"
        >
          <p className="text-[#5AC8FA] text-sm tracking-widest uppercase mb-3">frost echo</p>
          <h1 className="text-5xl font-semibold tracking-tight">Quiet frost.</h1>
          <p className="text-neutral-400 text-sm mt-3 max-w-md mx-auto">Drop files into a cool, frosted desk. Soft springs. Discord embeds on every link. Soft size warnings only.</p>
        </motion.div>

        <motion.div
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files) onFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className="glass rounded-[2.5rem] p-16 text-center border-2 border-dashed border-white/10 cursor-pointer hover:border-[#5AC8FA]/40 transition mb-8"
        >
          <input ref={inputRef} type="file" multiple hidden onChange={e => e.target.files && onFiles(e.target.files)} />
          <p className="text-neutral-300">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'drop files here'}</p>
          <p className="text-xs text-neutral-500 mt-2">or click to browse</p>
        </motion.div>

        {files.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 mb-8">
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="shared frost note"
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-[#5AC8FA]/40"
            />
            <div className="flex items-center gap-3 justify-center">
              <span className="text-xs text-neutral-500">frost accent</span>
              <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-10 h-10 rounded-full" />
            </div>
            {warn && <p className="text-amber-400 text-xs text-center">{warn}</p>}
            <button
              onClick={publish}
              disabled={busy}
              className="w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium disabled:opacity-50"
            >
              {busy ? 'settling frost…' : 'publish frost echo'}
            </button>
          </motion.div>
        )}

        <AnimatePresence>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500">Discord-ready links</p>
              {results.map((r, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-2xl p-4 text-sm">
                  {r.warn && <p className="text-amber-400 text-xs mb-1">{r.warn}</p>}
                  <p className="truncate text-neutral-300">{r.name}</p>
                  <a href={r.url} className="text-[#5AC8FA] break-all underline text-xs">{r.url}</a>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 text-center">
          <button onClick={() => navigate('home')} className="text-sm text-neutral-500 hover:text-white">← home</button>
        </div>
      </div>
    </div>
  );
}
