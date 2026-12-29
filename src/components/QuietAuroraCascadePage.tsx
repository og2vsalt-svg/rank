import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietAuroraCascadePage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; url: string }[]>([]);
  const [warns, setWarns] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(8).then(setRecent).catch(() => {});
  }, []);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list);
    setFiles((prev) => [...prev, ...next].slice(0, 12));
    const big = next.filter((f) => f.size > 40 * 1024 * 1024);
    if (big.length) {
      setWarns((w) => [...w, `${big.length} large file${big.length > 1 ? 's' : ''} — may feel slow while uploading. No hard limits.`]);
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
          caption: caption.trim() || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'quietauroracascade', accent, flow: 'aurora' },
        });
        if (res.ok && res.id) {
          results.push({ id: res.id, name: file.name, url: shareUrls(res.id).app });
        }
      } catch (e: any) {
        setError(e.message || 'one file failed');
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setLinks(results);
    setStatus(results.length ? 'done' : 'idle');
    setFiles([]);
    if (results.length) listPublicShares(8).then(setRecent).catch(() => {});
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${accent}33, transparent 40%, ${accent}22 70%, transparent)`,
            }}
          />
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            style={{
              background: `radial-gradient(ellipse at 20% 30%, ${accent}22, transparent 50%), radial-gradient(ellipse at 80% 70%, ${accent}18, transparent 50%)`,
              backgroundSize: '200% 200%',
            }}
          />
          <p className="text-[13px] font-medium tracking-wide text-[#5AC8FA] mb-2 relative">Quiet Aurora Cascade</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white relative">Aurora cascade.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Drop local files into a living aurora cascade. Shared caption and living accent. Soft undulating layers settle each file with gentle spring motion on frosted glass. Soft size warnings only. Polished Discord embeds on every link. Human-crafted Apple-style spring animations. Distinct flowing cascade from pure file vaults. All prior features remain fully intact.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/40'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/40');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 cursor-pointer hover:border-[#5AC8FA]/40 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop files or click'}</p>
            <p className="text-neutral-500 text-sm mt-1">up to twelve at once</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div className="mb-6 space-y-1.5 max-h-36 overflow-y-auto text-sm text-neutral-400 relative">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16, x: -8 }}
                  animate={{ opacity: 1, y: 0, x: 0 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 18, delay: i * 0.03 }}
                  className="flex justify-between items-center"
                >
                  <span className="truncate">{f.name}</span>
                  <span className="text-xs">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </motion.div>
              ))}
            </div>
          )}

          <div className="flex gap-3 mb-5 relative">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Shared aurora caption"
              rows={2}
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
            />
          </div>

          {warns.map((w, i) => (
            <p key={i} className="text-[13px] text-amber-300/80 mb-2 text-center relative">{w}</p>
          ))}

          {status === 'uploading' && (
            <div className="mb-5 h-1.5 bg-white/10 rounded-full overflow-hidden relative">
              <motion.div
                className="h-full"
                style={{ background: accent }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 90, damping: 18 }}
              />
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={!files.length || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {status === 'uploading' ? `Cascading… ${progress}%` : status === 'done' ? 'Cascade ready' : 'Share into the cascade'}
          </motion.button>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-2 relative"
              >
                {links.map((l, i) => (
                  <motion.button
                    key={l.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, type: 'spring', stiffness: 120, damping: 20 }}
                    onClick={() => navigate('share', l.id)}
                    className="block w-full text-left text-sm text-[#5AC8FA] hover:underline truncate"
                  >
                    {l.name} → {l.url}
                  </motion.button>
                ))}
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready on every link</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center relative">{error}</motion.p>
            )}
          </AnimatePresence>

          {recent.length > 0 && (
            <div className="mt-10 relative">
              <p className="text-[13px] font-medium text-neutral-500 mb-3">Recent public shares</p>
              <div className="space-y-2">
                {recent.map((r, i) => (
                  <motion.button
                    key={r.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, type: 'spring', stiffness: 100, damping: 18 }}
                    onClick={() => navigate('share', r.id)}
                    className="w-full text-left text-sm text-neutral-300 hover:text-white truncate py-1.5 px-3 rounded-xl hover:bg-white/5 transition"
                  >
                    {r.name || 'untitled'} · {(r.size / 1024 / 1024).toFixed(1)} MB
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
