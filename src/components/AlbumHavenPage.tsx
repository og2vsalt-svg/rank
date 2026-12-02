import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AlbumHavenPage() {
  const { navigate } = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [links, setLinks] = useState<{ id: string; name: string; link: string; warn?: string }[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).filter(f => f.type.startsWith('image/') || true); // allow any, prefer images
    setFiles(prev => [...prev, ...next].slice(0, 24)); // soft practical
    setLinks([]);
    setError('');
  }, []);

  const remove = (idx: number) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const publish = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    setProgress(0);
    const out: typeof links = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const res = await publishLocalFile(f, {
        caption: note.trim() || title.trim() || f.name,
        color: accent,
        cardTitle: title.trim() || f.name,
        meta: { desk: 'albumhaven', album: title.trim() || 'quiet album', index: i },
      });
      if (res.ok && res.id) {
        out.push({
          id: res.id,
          name: f.name,
          link: shareUrls(res.id).embed,
          warn: res.warn || undefined,
        });
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setLinks(out);
    setBusy(false);
    if (out.length) {
      const albumText = `${title || 'Quiet Album'}\n\n${out.map((l, i) => `${i + 1}. ${l.name}\n${l.link}`).join('\n\n')}`;
      // optionally publish the index as a note too
      try {
        const blob = new Blob([albumText], { type: 'text/plain' });
        const indexFile = new File([blob], `${(title || 'album').replace(/\s+/g, '-')}-index.txt`, { type: 'text/plain' });
        await publishLocalFile(indexFile, {
          caption: note || 'Album index',
          color: accent,
          cardTitle: `${title || 'Album'} index`,
          meta: { desk: 'albumhaven', kind: 'index' },
        });
      } catch {}
    }
  };

  const totalSize = files.reduce((a, f) => a + f.size, 0);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          className="glass rounded-[40px] p-8 md:p-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-widest uppercase mb-3">album haven</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">A quiet album.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-10">
            Drop several local images. Publish them as polished shares under one title. Every link ships with a Discord embed. Soft size warnings only.
          </p>

          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Album title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Shared note for the embeds"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Accent glow</span>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
          >
            <input ref={inputRef} type="file" multiple accept="image/*" className="hidden" onChange={e => e.target.files && addFiles(e.target.files)} />
            <p className="text-neutral-300 text-sm">{files.length ? `${files.length} file${files.length > 1 ? 's' : ''} ready` : 'Drop images or click to choose'}</p>
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
              {files.map((f, i) => (
                <div key={i} className="relative group">
                  {f.type.startsWith('image/') ? (
                    <img src={URL.createObjectURL(f)} alt="" className="w-full aspect-square object-cover rounded-2xl" />
                  ) : (
                    <div className="w-full aspect-square bg-black/40 rounded-2xl grid place-items-center text-xs text-neutral-500">{f.name.slice(0, 8)}</div>
                  )}
                  <button onClick={() => remove(i)} className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full text-xs text-white opacity-0 group-hover:opacity-100">×</button>
                </div>
              ))}
            </div>
          )}

          {totalSize > 50 * 1024 * 1024 && (
            <p className="text-xs text-amber-300/80 mb-4">large album — may feel slow while uploading. nothing is blocked.</p>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!files.length || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? `publishing… ${progress}%` : 'publish album'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {links.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-3">
                <p className="text-xs text-neutral-500">discord embeds ready</p>
                {links.map(l => (
                  <div key={l.id} className="glass rounded-2xl p-4">
                    <p className="text-xs text-neutral-400 mb-1">{l.name}</p>
                    <p className="text-sm text-[#0A84FF] break-all">{l.link}</p>
                    {l.warn && <p className="text-xs text-amber-300/70 mt-1">{l.warn}</p>}
                    <button onClick={() => navigate('share', l.id)} className="text-xs text-white underline mt-2">view</button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
