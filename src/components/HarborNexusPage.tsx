import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HarborNexusPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [links, setLinks] = useState<string[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // soft fetch of recent public shares if available
    fetch('/api/shelf?limit=6').then(r => r.json()).then(d => {
      if (Array.isArray(d)) setRecent(d);
    }).catch(() => {});
  }, []);

  const onFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    setFiles(arr);
    const w: string[] = [];
    arr.forEach(f => {
      const mb = f.size / 1024 / 1024;
      if (mb > 40) w.push(`${f.name}: large (${mb.toFixed(1)} MB) — may feel slow while uploading. No hard limits.`);
    });
    setWarns(w);
    setLinks([]);
    setStatus('idle');
    setError(null);
  }, []);

  const publish = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    const newLinks: string[] = [];
    try {
      for (const f of files) {
        const res = await publishLocalFile(f, {
          caption: caption.trim() || f.name,
          color,
          cardTitle: f.name,
          meta: { desk: 'harbornexus' },
        });
        if (res.ok && res.id) {
          newLinks.push(shareUrls(res.id).app);
        } else {
          throw new Error(res.error || `failed on ${f.name}`);
        }
      }
      setLinks(newLinks);
      setStatus('done');
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('idle');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 75, damping: 23 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl mb-10"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#5AC8FA] mb-3 uppercase">Harbor Nexus</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Central quiet harbor.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop local files into the shared harbor. Soft size warnings only. Shared caption and accent. Every link ships with polished Discord embeds. Apple-style springs, frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.004 }}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-12 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/50 transition-all bg-black/10"
          >
            <p className="text-neutral-200 text-[16px] font-medium">
              {files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Drop files here'}
            </p>
            <p className="text-neutral-500 text-sm mt-2">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && onFiles(e.target.files)}
            />
          </motion.div>

          {files.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 space-y-1 text-sm text-neutral-400">
              {files.map((f, i) => (
                <div key={i} className="truncate">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</div>
              ))}
            </motion.div>
          )}

          <div className="flex gap-3 mb-5">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-12 h-12 rounded-xl border border-white/10 bg-transparent cursor-pointer"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared harbor note (optional)"
              rows={2}
              className="flex-1 bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
            />
          </div>

          {warns.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[13px] text-amber-300/90 mb-5 space-y-1"
            >
              {warns.map((w, i) => <p key={i}>{w}</p>)}
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#5AC8FA] to-[#0A84FF]"
          >
            {status === 'uploading' ? 'Arriving…' : status === 'done' ? 'Arrived' : 'Share to harbor'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 space-y-2"
              >
                {links.map((l, i) => (
                  <button
                    key={i}
                    onClick={() => navigate('share', l.split('/').pop() || '')}
                    className="block w-full text-left text-sm text-[#5AC8FA] underline-offset-4 hover:underline truncate"
                  >
                    {l}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {recent.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-[32px] p-8">
            <h2 className="text-xl font-semibold mb-4 text-white">Recent arrivals</h2>
            <div className="space-y-2">
              {recent.map((r: any, i: number) => (
                <button
                  key={i}
                  onClick={() => navigate('share', r.id)}
                  className="block w-full text-left text-sm text-neutral-300 hover:text-white truncate"
                >
                  {r.title || r.name || r.id}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
