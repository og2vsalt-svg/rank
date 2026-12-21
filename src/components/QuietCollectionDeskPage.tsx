import { useState, useCallback } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface CollectionItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  preview?: string;
  note: string;
}

export default function QuietCollectionDeskPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
  };

  const addFiles = async (files: File[]) => {
    const next: CollectionItem[] = [];
    let big = false;
    for (const file of files) {
      if (file.size > 40 * 1024 * 1024) big = true;
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let preview: string | undefined;
      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }
      next.push({
        id,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        preview,
        note: '',
      });
    }
    setItems((prev) => [...next, ...prev]);
    setWarn(big ? 'Some files are large — the browser may feel slower while publishing. No hard limits.' : null);
  };

  const publishCollection = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    setError(null);
    setLinks([]);
    try {
      const published: string[] = [];
      for (const item of items) {
        const res = await publishLocalFile(item.file, {
          caption: item.note || desc || title || 'Quiet collection item',
          author: 'collection',
          cardTitle: title || 'Quiet Collection',
          meta: { collection: title, desc },
        });
        if (res.ok && res.id) {
          published.push(shareUrls(res.id).app);
        } else {
          setError(res.error || 'Failed to publish one item');
          break;
        }
      }
      setLinks(published);
    } catch (e: any) {
      setError(e.message || 'Publish failed');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 22 }}
          className="glass rounded-[36px] p-6 md:p-10 border border-white/5"
        >
          <p className="text-[13px] text-[#5AC8FA] mb-2">Quiet Collection Desk</p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-2 text-white">Gather files into a quiet collection.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-6">
            Drop local files here. They settle as reorderable cards with soft Apple-style springs. Add a title and notes, then publish each as a polished share link with Discord embeds. Different from a pure single-file vault. Soft size warnings only.
          </p>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Collection title"
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Optional description"
              rows={2}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#5AC8FA]/40 resize-none"
            />
          </div>

          <label className="block mb-6">
            <div className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center text-neutral-500 hover:border-[#5AC8FA]/30 transition cursor-pointer">
              Drop files or click to select
              <input type="file" multiple className="hidden" onChange={onSelect} />
            </div>
          </label>

          {warn && <p className="text-xs text-amber-300/80 mb-4">{warn}</p>}
          {error && <p className="text-xs text-red-400 mb-4">{error}</p>}

          <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-3 mb-6">
            <AnimatePresence>
              {items.map((item) => (
                <Reorder.Item key={item.id} value={item} className="glass rounded-2xl p-4 flex gap-4 items-center">
                  {item.preview && (
                    <img src={item.preview} alt="" className="w-16 h-16 rounded-xl object-cover" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500">{(item.size / 1024).toFixed(1)} KB</p>
                    <input
                      value={item.note}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((it) => (it.id === item.id ? { ...it, note: e.target.value } : it))
                        )
                      }
                      placeholder="Quiet note…"
                      className="mt-1 w-full bg-transparent text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                    className="text-xs text-neutral-500 hover:text-white"
                  >
                    remove
                  </button>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 space-y-2"
              >
                <p className="text-xs text-neutral-400">Published shares</p>
                {links.map((l) => (
                  <button
                    key={l}
                    onClick={() => navigate('share', l.split('/').pop() || '')}
                    className="block text-left text-[#5AC8FA] text-xs truncate hover:underline"
                  >
                    {l}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={publishCollection}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-black disabled:opacity-40 bg-[#5AC8FA]"
          >
            {busy ? 'Publishing…' : `Publish collection (${items.length})`}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
