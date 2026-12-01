import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function LumenCascadePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [captions, setCaptions] = useState<string[]>([]);
  const [color, setColor] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next]);
    setCaptions((prev) => [...prev, ...next.map(() => '')]);
    setWarns((prev) => [
      ...prev,
      ...next.map((f) =>
        f.size > 40 * 1024 * 1024 ? 'Large file — may feel slow while uploading. No hard limits.' : ''
      ),
    ]);
  }, []);

  const publishAll = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    const results: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const res = await publishLocalFile(file, {
          caption: captions[i]?.trim() || file.name,
          color,
          cardTitle: file.name,
          meta: { desk: 'lumencascade' },
        });
        if (res.ok && res.id) results.push(shareUrls(res.id).app);
      } catch {
        // continue with others
      }
    }
    setLinks(results);
    setStatus('done');
  };

  const remove = (idx: number) => {
    setFiles((f) => f.filter((_, i) => i !== idx));
    setCaptions((c) => c.filter((_, i) => i !== idx));
    setWarns((w) => w.filter((_, i) => i !== idx));
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Lumen Cascade</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Many quiet drops.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Batch local files into polished share links. Each carries its own caption and a shared accent. Soft size warnings only. Discord embeds on every link.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/40');
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop several files</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <label className="text-sm text-neutral-400">Accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
          </div>

          <AnimatePresence>
            {files.map((f, i) => (
              <motion.div
                key={f.name + i}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-4 rounded-2xl bg-black/30 border border-white/5"
              >
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm text-white truncate pr-4">{f.name}</p>
                  <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white">remove</button>
                </div>
                <p className="text-xs text-neutral-500 mb-2">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                {warns[i] && <p className="text-[12px] text-amber-300/80 mb-2">{warns[i]}</p>}
                <input
                  value={captions[i] || ''}
                  onChange={(e) => {
                    const next = [...captions];
                    next[i] = e.target.value;
                    setCaptions(next);
                  }}
                  placeholder="Caption for this file"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#0A84FF] mt-4"
          >
            {status === 'uploading' ? 'Cascading…' : status === 'done' ? 'Shared' : 'Share cascade'}
          </motion.button>

          {links.length > 0 && (
            <div className="mt-6 space-y-2">
              {links.map((l) => (
                <button
                  key={l}
                  onClick={() => navigate('share', l.split('/').pop() || '')}
                  className="block w-full text-left text-sm text-[#0A84FF] underline-offset-2 hover:underline truncate"
                >
                  {l}
                </button>
              ))}
              <p className="text-xs text-neutral-500">Discord embeds ready on every link</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
