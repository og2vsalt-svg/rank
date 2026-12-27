import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, type CloudMeta, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type LibraryItem = {
  id: string;
  shareId: string;
  title: string;
  note: string;
  tags: string[];
  addedAt: number;
};

export default function SilkLibraryPage() {
  const { navigate } = useRouter();
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [search, setSearch] = useState('');
  const [newShareId, setNewShareId] = useState('');
  const [publicRecent, setPublicRecent] = useState<CloudMeta[]>([]);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('silk-library');
    if (saved) setLibrary(JSON.parse(saved));
    listPublicShares(12).then(setPublicRecent).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('silk-library', JSON.stringify(library));
  }, [library]);

  const addToLibrary = useCallback((share: CloudMeta | null, note = '', tags: string[] = []) => {
    if (!share) return;
    const item: LibraryItem = {
      id: Math.random().toString(36).slice(2, 10),
      shareId: share.id,
      title: share.cardTitle || share.name || 'Untitled',
      note,
      tags,
      addedAt: Date.now(),
    };
    setLibrary((p) => [item, ...p.filter((i) => i.shareId !== share.id)]);
  }, []);

  const removeItem = (id: string) => setLibrary((p) => p.filter((i) => i.id !== id));

  const filtered = library.filter((item) =>
    !search ||
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.note.toLowerCase().includes(search.toLowerCase()) ||
    item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-2">Silk Library</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Your quiet collection.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Organize published shares locally with notes and tags. Soft presence only. Every link remains Discord-ready.
          </p>

          <div className="flex gap-3 mb-6">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search library…"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 transition"
            />
          </div>

          <div className="mb-8">
            <p className="text-xs text-neutral-500 mb-3 tracking-wide">Add from recent public</p>
            <div className="flex flex-wrap gap-2">
              {publicRecent.slice(0, 6).map((share) => (
                <button
                  key={share.id}
                  onClick={() => addToLibrary(share)}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-300 transition"
                >
                  + {share.cardTitle || share.name || 'share'}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {filtered.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 140, damping: 22, delay: index * 0.03 }}
                className="glass rounded-2xl p-5 mb-3 border border-white/5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <button
                      onClick={() => navigate('share', item.shareId)}
                      className="text-sm font-medium text-white hover:text-[#0A84FF] text-left truncate block"
                    >
                      {item.title}
                    </button>
                    {item.note && <p className="text-xs text-neutral-400 mt-1">{item.note}</p>}
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {item.tags.map((tag) => (
                          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-[#AF52DE]/20 text-[#AF52DE]">{tag}</span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-neutral-600 mt-2">{shareUrls(item.shareId).app}</p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-neutral-500 hover:text-white px-2 py-1"
                  >
                    remove
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <p className="text-center text-neutral-500 text-sm py-12">Library is quiet. Add shares from the stream or recent public.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
