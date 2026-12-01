import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AuroraVaultPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(arr);
    const large = arr.some(f => f.size > 40 * 1024 * 1024);
    setWarn(large ? 'Large files may feel slow. No hard limits.' : null);
  }, []);

  const publish = async () => {
    if (!files.length) return;
    setStatus('uploading');
    const results: string[] = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || file.name,
        color: accent,
        cardTitle: file.name,
        meta: { desk: 'auroravault' },
      });
      if (res.ok && res.id) results.push(shareUrls(res.id).app);
    }
    setLinks(results);
    setStatus('done');
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 75, damping: 20 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#BF5AF2] mb-3 uppercase">Aurora Vault</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white">Files under northern light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Multi-file drop with shared note and aurora accent. Soft size warnings only. Discord embeds on every link. Quiet Apple springs.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-12 text-center mb-6 cursor-pointer hover:border-[#BF5AF2]/40 bg-black/10"
          >
            <p className="text-neutral-200">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop here'}</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && onFiles(e.target.files)} />
          </div>

          {warn && <p className="text-[13px] text-amber-300/90 mb-4 text-center">{warn}</p>}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared horizon note"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#BF5AF2]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-12 rounded-xl border border-white/10 cursor-pointer" />
            <span className="text-sm text-neutral-400">Aurora accent</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15.5px] font-medium text-white disabled:opacity-40 bg-gradient-to-b from-[#BF5AF2] to-[#5E5CE6]"
          >
            {status === 'uploading' ? 'Glowing…' : status === 'done' ? 'Settled' : 'Share under aurora'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-1">
                <p className="text-xs text-neutral-500 text-center mb-2">Discord embeds ready</p>
                {links.map((l, i) => (
                  <button key={i} onClick={() => navigate('share', l.split('/').pop() || '')} className="block text-sm text-[#BF5AF2] hover:underline">{l}</button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
