import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function WaveDropPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [shared, setShared] = useState<{name: string; link: string}[]>([]);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(prev => [...prev, ...arr]);
    setStatus('idle');
    setShared([]);
  }, []);

  const publishAll = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    setProgress(0);
    const results: {name: string; link: string}[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const res = await publishLocalFile(f, {
          caption: f.name,
          color: '#0A84FF',
          cardTitle: f.name,
          meta: { desk: 'wavedrop', index: i },
        });
        if (res.ok && res.id) {
          results.push({ name: f.name, link: shareUrls(res.id).app });
        }
      } catch {}
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setShared(results);
    setStatus('done');
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Wave Drop</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Files arrive in sequence.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop multiple local files. They publish one after another with soft size warnings only. Every resulting link ships with polished Discord embeds.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click'}</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="space-y-2 mb-6 max-h-40 overflow-y-auto">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex justify-between text-sm text-neutral-400 bg-black/20 rounded-xl px-4 py-2"
                >
                  <span className="truncate">{f.name}</span>
                  <span className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </motion.div>
              ))}
            </div>
          )}

          {status === 'uploading' && (
            <div className="mb-6">
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-[#0A84FF]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: 'spring', stiffness: 100 }}
                />
              </div>
              <p className="text-xs text-center text-neutral-500 mt-2">{progress}%</p>
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#0A84FF]"
          >
            {status === 'uploading' ? 'Waving…' : status === 'done' ? 'Shared' : 'Share the wave'}
          </motion.button>

          <AnimatePresence>
            {shared.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3"
              >
                {shared.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => navigate('share', s.link.split('/').pop() || '')}
                    className="block w-full text-left text-sm text-[#0A84FF] underline-offset-2 hover:underline truncate"
                  >
                    {s.name} — Discord ready
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
