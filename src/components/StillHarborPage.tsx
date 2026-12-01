import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function StillHarborPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; url: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent).catch(() => {});
  }, [links.length]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).slice(0, 8);
    setFiles((prev) => [...prev, ...next].slice(0, 8));
    next.forEach((file) => {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setPreviews((p) => [...p, url].slice(-8));
      }
    });
    const big = next.filter((f) => f.size > 40 * 1024 * 1024);
    if (big.length) {
      setWarns((w) => [...new Set([...w, `Large file${big.length > 1 ? 's' : ''} detected — upload may feel slow. No hard limits.`])]);
    }
  }, []);

  const publish = async () => {
    if (!files.length || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    setLinks([]);
    setProgress(0);
    const results: { id: string; name: string; url: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const res = await publishLocalFile(file, {
          caption: caption.trim() || undefined,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'stillharbor', accent },
        });
        if (res.ok && res.id) {
          results.push({ id: res.id, name: file.name, url: shareUrls(res.id).app });
        }
      } catch (e: any) {
        setError(e?.message || 'one file failed to publish');
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setLinks(results);
    setStatus(results.length ? 'done' : 'idle');
    setFiles([]);
    setPreviews([]);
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
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Still Harbor</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Quiet landings.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files into a calm harbor. Shared note and accent color. Soft size warnings only. Every resulting link carries a polished Discord embed. Apple-style springs on frosted glass.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#0A84FF]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#0A84FF]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click to choose'}</p>
            <p className="text-neutral-500 text-sm mt-1">images preview live · soft warnings only</p>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
          </div>

          {previews.length > 0 && (
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
              {previews.map((src, i) => (
                <motion.img
                  key={i}
                  src={src}
                  alt=""
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  className="w-16 h-16 rounded-xl object-cover border border-white/10"
                />
              ))}
            </div>
          )}

          {files.length > 0 && (
            <div className="mb-5 space-y-1 text-sm text-neutral-400 max-h-28 overflow-y-auto">
              {files.map((f, i) => (
                <div key={i} className="flex justify-between">
                  <span className="truncate max-w-[70%]">{f.name}</span>
                  <span className="text-xs tabular-nums">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3 mb-5">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer shrink-0"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared harbor note"
              rows={2}
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
            />
          </div>

          {warns.map((w, i) => (
            <p key={i} className="text-[13px] text-amber-300/80 mb-2 text-center">{w}</p>
          ))}

          {status === 'uploading' && (
            <div className="mb-5 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full"
                style={{ background: accent }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {status === 'uploading' ? `Publishing… ${progress}%` : status === 'done' ? 'Published' : 'Publish to harbor'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-2"
              >
                {links.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => navigate('share', l.id)}
                    className="block w-full text-left text-sm text-[#0A84FF] hover:underline truncate"
                  >
                    {l.name} → {l.url}
                  </button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-10"
          >
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent arrivals</p>
            <div className="grid gap-3">
              {recent.map((r) => (
                <button
                  key={r.id}
                  onClick={() => navigate('share', r.id)}
                  className="glass rounded-2xl p-4 text-left hover:bg-white/5 transition"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-white truncate max-w-[70%]">{r.name || 'Untitled'}</span>
                    <span className="text-xs text-neutral-500">{r.size ? `${(r.size / 1024 / 1024).toFixed(1)} MB` : ''}</span>
                  </div>
                  {r.caption && <p className="text-xs text-neutral-400 mt-1 truncate">{r.caption}</p>}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
