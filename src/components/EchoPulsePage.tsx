import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function EchoPulsePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [links, setLinks] = useState<{id: string; name: string; url: string}[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warns, setWarns] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    setFiles(prev => [...prev, ...arr]);
    const big = arr.filter(f => f.size > 40 * 1024 * 1024);
    if (big.length) {
      setWarns(prev => [...prev, ...big.map(f => `${f.name} (${(f.size/1024/1024).toFixed(1)} MB) — may feel slow. No hard limits.`)]);
    }
    setStatus('idle');
    setError(null);
  }, []);

  const publishAll = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    setLinks([]);
    try {
      const results = [];
      for (const file of files) {
        const res = await publishLocalFile(file, {
          caption: note.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'echopulse' }
        });
        if (!res.ok || !res.id) throw new Error(res.error || `failed ${file.name}`);
        results.push({ id: res.id, name: file.name, url: shareUrls(res.id).app });
      }
      setLinks(results);
      setStatus('done');
    } catch (e: any) {
      setError(e.message || 'could not publish');
      setStatus('error');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[32px] p-8 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] tracking-[0.2em] text-[#5AC8FA] uppercase mb-3">Echo Pulse</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Quiet multi-file echo.</h1>
          <p className="text-neutral-400 text-[15px] leading-relaxed mb-8">
            Drop several files. They share one note and accent. Soft size warnings only. Every link arrives with a polished Discord embed.
          </p>

          <motion.div
            whileHover={{ scale: 1.005 }}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/50 bg-black/10 transition"
          >
            <p className="text-neutral-200 font-medium">Drop files</p>
            <p className="text-neutral-500 text-sm mt-1">or click</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
          </motion.div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex justify-between items-center text-sm text-neutral-300 bg-white/5 rounded-2xl px-4 py-2.5 mb-2"
              >
                <span className="truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</span>
                <button onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))} className="text-neutral-500 text-xs hover:text-white">×</button>
              </motion.div>
            ))}
          </AnimatePresence>

          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Shared echo note"
            rows={2}
            className="w-full mt-4 bg-black/20 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 resize-none"
          />

          <div className="flex items-center gap-3 my-5">
            <span className="text-sm text-neutral-400">Accent</span>
            <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-9 h-9 rounded-full border border-white/10" />
          </div>

          {warns.map((w, i) => (
            <p key={i} className="text-[13px] text-amber-300/90 text-center mb-1">{w}</p>
          ))}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publishAll}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 font-medium text-white disabled:opacity-40 mt-2"
            style={{ background: `linear-gradient(to bottom, ${accent}, #0A84FF)` }}
          >
            {status === 'uploading' ? 'Echoing…' : status === 'done' ? 'Echoed' : 'Share echo'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-2 text-center">
                {links.map(l => (
                  <button key={l.id} onClick={() => navigate('share', l.id)} className="block w-full text-sm text-[#5AC8FA] hover:underline break-all">
                    {l.name}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 mt-3">Discord embeds on every link</p>
              </motion.div>
            )}
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
