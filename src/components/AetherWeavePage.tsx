import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { useRouter } from './Router';

export default function AetherWeavePage() {
  const { files, addText, addFiles } = useVault();
  const { navigate } = useRouter();
  const [note, setNote] = useState('');
  const [title, setTitle] = useState('');
  const [warn, setWarn] = useState('');

  const weaveItems = useMemo(() => {
    return [...files]
      .filter((f) => f.folder === 'weave' || f.tags?.includes('weave'))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 24);
  }, [files]);

  const dropNote = async () => {
    if (!note.trim()) return;
    const name = title.trim() || 'weave-note.txt';
    const res = await addText(name, note, 'weave');
    if (res.warn) setWarn(res.warn);
    setNote('');
    setTitle('');
  };

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const list = e.dataTransfer.files;
    if (!list?.length) return;
    const res = await addFiles(list, 'weave');
    if (res.warn) setWarn(res.warn);
  };

  return (
    <div className="mesh min-h-screen" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Aether Weave</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white">Quiet threads.</h1>
          <p className="text-neutral-400 mt-2 max-w-md mx-auto">
            Drop notes or files into a soft timeline. No size caps — only a gentle note if things feel slow. Every link still carries polished Discord embeds.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.1 }}
          className="glass rounded-[42px] p-6 md:p-8 mb-10 border border-white/5"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Thread title (optional)"
            className="w-full bg-transparent text-white placeholder:text-neutral-500 text-lg font-medium mb-3 focus:outline-none"
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Weave a quiet note…"
            rows={4}
            className="w-full bg-transparent text-neutral-300 placeholder:text-neutral-600 resize-none focus:outline-none text-sm leading-relaxed"
          />
          <div className="flex justify-end pt-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={dropNote}
              className="px-6 py-2.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
            >
              Drop thread
            </motion.button>
          </div>
          {warn && (
            <p className="text-xs text-amber-400/80 mt-3 text-center">{warn}</p>
          )}
        </motion.div>

        <div className="space-y-4">
          <AnimatePresence>
            {weaveItems.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 160, damping: 22, delay: i * 0.03 }}
                className="glass rounded-3xl p-5 border border-white/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {new Date(item.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      {item.size ? ` · ${(item.size / 1024 / 1024).toFixed(1)} MB` : ''}
                    </p>
                  </div>
                  {item.public && (
                    <button
                      onClick={() => navigate('share', item.id)}
                      className="text-xs text-[#0A84FF] shrink-0"
                    >
                      view
                    </button>
                  )}
                </div>
                {item.note && <p className="text-sm text-neutral-400 mt-3 leading-relaxed">{item.note}</p>}
              </motion.div>
            ))}
          </AnimatePresence>
          {weaveItems.length === 0 && (
            <div className="text-center text-neutral-500 py-12 text-sm">
              No threads yet. Drop a note or file above — they land softly in the weave.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
