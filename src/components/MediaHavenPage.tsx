import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function MediaHavenPage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; type: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(8).then((shares) => {
      setRecent(shares.filter((s) => s.type.startsWith('audio/') || s.type.startsWith('video/') || s.type.startsWith('image/')));
    }).catch(() => {});
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('audio/') || f.type.startsWith('video/') || f.type.startsWith('image/')
    );
    if (dropped.length) setFiles((prev) => [...prev, ...dropped].slice(0, 8));
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list).filter((f) =>
      f.type.startsWith('audio/') || f.type.startsWith('video/') || f.type.startsWith('image/')
    );
    setFiles((prev) => [...prev, ...next].slice(0, 8));
  };

  const publish = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const outs: typeof results = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption.trim() || undefined,
        color: accent,
        cardTitle: file.name,
        meta: { kind: 'media-haven' },
      });
      if (res.ok && res.id && res.embed) {
        outs.push({ id: res.id, embed: res.embed, name: file.name, type: file.type, warn: res.warn });
      } else {
        setError(res.error || `could not publish ${file.name}`);
        break;
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) {
      listPublicShares(8).then((shares) => {
        setRecent(shares.filter((s) => s.type.startsWith('audio/') || s.type.startsWith('video/') || s.type.startsWith('image/')));
      }).catch(() => {});
    }
  };

  const hasLarge = files.some((f) => f.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">media haven</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Quiet media drops.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Drop audio, video, or images. Native players, soft size notes only. Every link ships with polished Discord embeds.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2.5rem] p-16 text-center border-2 border-dashed cursor-pointer transition-all duration-300 ${dragging ? 'border-[#0A84FF] bg-white/10 scale-[1.01]' : 'border-white/15 hover:border-white/30'}`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="audio/*,video/*,image/*"
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <p className="text-neutral-200 text-base">{files.length ? `${files.length} media file${files.length > 1 ? 's' : ''} ready` : 'Drop media or click to choose'}</p>
          {files.length > 0 && (
            <ul className="mt-4 space-y-1 text-xs text-neutral-500">
              {files.slice(0, 4).map((f, i) => (
                <li key={i}>{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</li>
              ))}
              {files.length > 4 && <li>and {files.length - 4} more…</li>}
            </ul>
          )}
        </div>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Some files are large — uploading may feel slow. No hard limits.
          </motion.p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Shared caption for Discord cards"
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <span className="text-xs text-neutral-500">Accent</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-8 h-8 rounded-full border-0 cursor-pointer"
            />
            <span className="text-xs text-neutral-400">{accent}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!files.length || busy}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Publishing quietly…' : 'Publish media links'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 text-center">Discord-ready media links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2">
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                    <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent media arrivals</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -2 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left"
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{s.type.split('/')[0]} · {s.caption || 'shared quietly'}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
