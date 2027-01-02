import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

type Drift = {
  id: string;
  note: string;
  file: File;
  thumb?: string;
  published?: { id: string; url: string; warn?: string | null };
};

export default function AppleQuietDriftPage() {
  const { navigate } = useRouter();
  const [drifts, setDrifts] = useState<Drift[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [publishing, setPublishing] = useState(false);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent);
  }, []);

  const addDrifts = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setPublishing(true);
    const baseNote = sharedNote.trim();
    for (const file of list) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      const note = baseNote || file.name;
      const drift: Drift = { id, note, file, thumb };
      setDrifts((d) => [drift, ...d]);
      try {
        const pub = await publishLocalFile(file, {
          caption: note,
          cardTitle: file.name,
          color: accent,
          meta: { desk: 'applequietdrift' },
        });
        if (pub.ok && pub.id) {
          setDrifts((d) =>
            d.map((x) =>
              x.id === id
                ? { ...x, published: { id: pub.id!, url: shareUrls(pub.id!).embed, warn: pub.warn } }
                : x,
            ),
          );
        }
      } catch {}
    }
    setPublishing(false);
    listPublicShares(6).then(setRecent);
  }, [sharedNote, accent]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.files?.length) addDrifts(e.dataTransfer.files);
    },
    [addDrifts],
  );

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 17 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-wide mb-2" style={{ color: accent }}>
            Apple quiet drift
          </p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Let files settle quietly.</h1>
          <p className="text-neutral-400 max-w-xl mx-auto leading-relaxed">
            Drop several local files. They land with staggered Apple spring motion under a shared note and living accent. Soft size warnings only. Every link ships with polished Discord embeds.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center gap-3 max-w-xl mx-auto mb-8">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="shared quiet note…"
            className="flex-1 w-full bg-black/30 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
          />
          <input
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
          />
        </div>

        <motion.div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-10 bg-black/20 backdrop-blur-xl cursor-pointer hover:border-[#5AC8FA]/30 transition"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addDrifts(e.target.files)}
          />
          <p className="text-neutral-300 text-sm">{publishing ? 'settling…' : 'drop files or click to attach'}</p>
          <p className="text-xs text-neutral-500 mt-1">large files may feel slow in the browser — nothing is blocked</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-5 mb-12">
          <AnimatePresence>
            {drifts.map((drift, i) => (
              <motion.div
                key={drift.id}
                layout
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 130, damping: 18, delay: i * 0.04 }}
                className="glass rounded-2xl p-5 border border-white/5"
              >
                {drift.thumb && <img src={drift.thumb} alt="" className="w-full h-40 object-cover rounded-xl mb-4" />}
                <p className="text-sm mb-2 text-white">{drift.note}</p>
                <p className="text-xs text-neutral-500 truncate">{drift.file.name}</p>
                {drift.published?.warn && <p className="text-xs text-amber-400 mt-1">{drift.published.warn}</p>}
                {drift.published && (
                  <button
                    onClick={() => navigator.clipboard.writeText(drift.published!.url)}
                    className="mt-3 text-xs px-3 py-1.5 rounded-full bg-[#5AC8FA]/20 text-[#5AC8FA] hover:bg-[#5AC8FA]/30 transition"
                  >
                    copy link
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {recent.length > 0 && (
          <div>
            <p className="text-xs text-neutral-500 tracking-wide mb-4 text-center">Recent drifts</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {recent.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left border border-white/5 hover:border-white/15 transition"
                >
                  <p className="text-sm text-white truncate">{s.name || 'untitled'}</p>
                  <p className="text-[11px] text-neutral-500 mt-1">{s.caption || 'no note'}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
