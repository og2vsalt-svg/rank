import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const SPECTRUM = ['#0A84FF', '#AF52DE', '#FF2D55', '#FF9500', '#FFCC00', '#30D158', '#64D2FF', '#5E5CE6'];

export default function SpectrumHavenPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles((prev) => [...prev, ...arr]);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 80 * 1024 * 1024 ? 'Large batch — may feel slow while uploading. No hard limits.' : null);
  }, []);

  const remove = (i: number) => setFiles((f) => f.filter((_, idx) => idx !== i));

  const publish = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    const out: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const color = SPECTRUM[i % SPECTRUM.length];
      const res = await publishLocalFile(file, {
        caption: note.trim() || file.name,
        color,
        cardTitle: file.name,
        meta: { desk: 'spectrumhaven', index: i },
      });
      if (res.ok && res.id) out.push(shareUrls(res.id).app);
    }
    setLinks(out);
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
          className="glass rounded-[36px] p-8 md:p-10 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Spectrum Haven</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Drop into spectrum.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Multiple local files arrive as a living spectrum. Each carries its own accent. Soft size warnings only. Every link ships with polished Discord embeds. Apple-style springs on frosted glass.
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
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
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

          {files.length > 0 && (
            <div className="space-y-2 mb-6">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-3 bg-black/20 rounded-2xl px-4 py-3">
                  <div className="w-3 h-3 rounded-full" style={{ background: SPECTRUM[i % SPECTRUM.length] }} />
                  <span className="text-sm text-white truncate flex-1">{f.name}</span>
                  <span className="text-xs text-neutral-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  <button onClick={() => remove(i)} className="text-xs text-neutral-500 hover:text-white">remove</button>
                </div>
              ))}
            </div>
          )}

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional shared quiet note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
          />

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 text-center">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl bg-[#0A84FF]"
          >
            {status === 'uploading' ? 'Sharing spectrum…' : status === 'done' ? 'Shared' : 'Publish spectrum'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-2">
                {links.map((l) => (
                  <button
                    key={l}
                    onClick={() => navigate('share', l.split('/').pop() || '')}
                    className="block w-full text-left text-sm text-[#0A84FF] underline-offset-2 hover:underline truncate"
                  >
                    {l}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
