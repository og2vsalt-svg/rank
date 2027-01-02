import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

type HorizonItem = {
  id: string;
  file: File;
  note: string;
  thumb?: string;
  published?: { id: string; url: string; warn?: string | null };
};

export default function AppleSilkHorizonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<HorizonItem[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [publishing, setPublishing] = useState(false);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent);
  }, []);

  const addItems = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setPublishing(true);
    const base = sharedNote.trim();
    for (const file of list) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      let thumb: string | undefined;
      if (file.type.startsWith('image/')) {
        try { thumb = URL.createObjectURL(file); } catch {}
      }
      const note = base || file.name.replace(/\.[^.]+$/, '');
      const item: HorizonItem = { id, file, note, thumb };
      setItems((prev) => [item, ...prev]);
      try {
        const pub = await publishLocalFile(file, {
          caption: note,
          cardTitle: file.name,
          color: accent,
          meta: { desk: 'applesilkhorizon', shared: base || null },
        });
        if (pub.ok && pub.id) {
          setItems((prev) =>
            prev.map((x) =>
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
      if (e.dataTransfer.files?.length) addItems(e.dataTransfer.files);
    },
    [addItems],
  );

  const large = items.some((i) => i.file.size > 40 * 1024 * 1024);
  const sizeNote = large ? 'large files may feel slow in the browser — nothing is blocked' : null;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 78, damping: 16 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-wide mb-2" style={{ color: accent }}>
            Apple Silk Horizon
          </p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Silk along the quiet horizon.</h1>
          <p className="text-neutral-400 max-w-xl mx-auto leading-relaxed">
            Drop local files. They land with staggered Apple spring motion in a horizontal silk flow under a shared note and living accent. Soft size warnings only. Every share uploads to the public database with polished Discord embeds.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center gap-3 max-w-xl mx-auto mb-8">
          <input
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="shared silk note…"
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
          whileHover={{ scale: 1.004 }}
          className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-6 bg-black/20 backdrop-blur-xl cursor-pointer hover:border-[#5AC8FA]/30 transition"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && addItems(e.target.files)}
          />
          <p className="text-neutral-300 text-sm">{publishing ? 'silk settling…' : 'drop files or click to attach'}</p>
          {sizeNote && <p className="text-xs text-amber-400/80 mt-2">{sizeNote}</p>}
          {!sizeNote && <p className="text-xs text-neutral-500 mt-1">soft size notes only — no hard limits</p>}
        </motion.div>

        <div className="flex gap-5 overflow-x-auto pb-4 mb-12 snap-x snap-mandatory">
          <AnimatePresence>
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 128, damping: 17, delay: i * 0.03 }}
                className="glass rounded-2xl p-5 border border-white/5 flex-shrink-0 w-72 snap-start"
              >
                {item.thumb && <img src={item.thumb} alt="" className="w-full h-36 object-cover rounded-xl mb-4" />}
                <p className="text-sm mb-1 text-white">{item.note}</p>
                <p className="text-xs text-neutral-500 truncate">{item.file.name}</p>
                {item.published?.warn && <p className="text-xs text-amber-400 mt-1">{item.published.warn}</p>}
                {item.published && (
                  <button
                    onClick={() => navigator.clipboard.writeText(item.published!.url)}
                    className="mt-3 text-xs px-3 py-1.5 rounded-full bg-[#5AC8FA]/20 text-[#5AC8FA] hover:bg-[#5AC8FA]/30 transition"
                  >
                    copy Discord link
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {recent.length > 0 && (
          <div>
            <p className="text-xs text-neutral-500 tracking-wide mb-4 text-center">Recent silk horizons</p>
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
