import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file?: File;
  text?: string;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  kind: 'file' | 'note';
};

export default function SilkAuroraQuillPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [draft, setDraft] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    if (total > 48_000_000) {
      setWarn('Large quill batch — may feel slower while publishing. No hard limits.');
    } else {
      setWarn(null);
    }
    const next: Item[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued' as const,
      note: '',
      kind: 'file' as const,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setItems((p) => [...p, ...next]);
  }, []);

  const addNote = () => {
    const t = draft.trim();
    if (!t) return;
    setItems((p) => [
      ...p,
      {
        id: Math.random().toString(36).slice(2, 10),
        status: 'queued',
        note: '',
        kind: 'note',
        text: t,
      },
    ]);
    setDraft('');
  };

  const publish = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (const item of items) {
      if (item.status === 'done') continue;
      setItems((p) => p.map((i) => (i.id === item.id ? { ...i, status: 'uploading' } : i)));
      try {
        if (item.kind === 'file' && item.file) {
          const caption =
            [sharedTitle.trim(), item.note.trim()].filter(Boolean).join(' · ') || item.file.name;
          const res = await publishLocalFile(item.file, {
            caption,
            color: accent,
            cardTitle: item.file.name,
            meta: { desk: 'silkauroraquill', sharedTitle: sharedTitle.trim() || null },
          });
          const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
          setItems((p) =>
            p.map((i) =>
              i.id === item.id
                ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
                : i,
            ),
          );
        } else if (item.kind === 'note' && item.text) {
          // Publish short notes as tiny text files so they get Discord embeds too
          const blob = new Blob([item.text], { type: 'text/plain' });
          const file = new File([blob], `quill-note-${item.id}.txt`, { type: 'text/plain' });
          const caption =
            [sharedTitle.trim(), item.note.trim(), item.text.slice(0, 80)].filter(Boolean).join(' · ');
          const res = await publishLocalFile(file, {
            caption,
            color: accent,
            cardTitle: sharedTitle.trim() || 'Quiet quill note',
            meta: { desk: 'silkauroraquill', kind: 'note', body: item.text },
          });
          const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
          setItems((p) =>
            p.map((i) =>
              i.id === item.id
                ? { ...i, status: res.ok ? 'done' : 'error', link, error: res.error }
                : i,
            ),
          );
        }
      } catch (e: any) {
        setItems((p) =>
          p.map((i) => (i.id === item.id ? { ...i, status: 'error', error: e.message } : i)),
        );
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 82, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-11 border border-white/5 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 20% 0%, ${accent}44, transparent 50%), radial-gradient(ellipse at 90% 100%, #AF52DE33, transparent 45%)`,
            }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>
            Silk Aurora Quill
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white relative">
            Write and drop.
          </h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            A hybrid quill desk — short notes and local files share one aurora surface. Shared title, living
            accent, staggered Apple springs. Soft size warnings only. Every link ships with polished Discord
            embeds and lands in the public database. Distinct from pure file vaults and pure note desks.
          </p>

          <div className="flex gap-3 mb-5 relative">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <input
              value={sharedTitle}
              onChange={(e) => setSharedTitle(e.target.value)}
              placeholder="Shared title for this quill"
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/25 transition"
            />
          </div>

          <div className="mb-5 relative">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a short echo…"
              rows={3}
              className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/25 transition resize-none"
            />
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={addNote}
              disabled={!draft.trim()}
              className="mt-2 px-4 py-2 rounded-full text-sm font-medium text-black disabled:opacity-40"
              style={{ background: accent }}
            >
              Add note to quill
            </motion.button>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('ring-2', 'ring-white/20');
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-white/20')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-white/20');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-6 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
          >
            <p className="text-neutral-300 text-[15px]">Drop files onto the quill</p>
            <p className="text-neutral-500 text-sm mt-1">or click · soft warnings only</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-4 relative">{warn}</p>}

          <div className="space-y-2.5 relative">
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    type: 'spring',
                    stiffness: 170,
                    damping: 22,
                    delay: Math.min(idx * 0.04, 0.45),
                  }}
                  className="glass rounded-2xl p-4 border border-white/5"
                >
                  <div className="flex items-start gap-3">
                    {item.kind === 'file' && item.preview ? (
                      <img src={item.preview} alt="" className="w-11 h-11 rounded-xl object-cover" />
                    ) : (
                      <div
                        className="w-11 h-11 rounded-xl grid place-items-center text-[10px] text-black font-medium"
                        style={{ background: accent }}
                      >
                        {item.kind === 'note' ? 'note' : 'file'}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.kind === 'note' ? item.text?.slice(0, 72) : item.file?.name}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {item.kind === 'file' && item.file
                          ? `${(item.file.size / 1024 / 1024).toFixed(1)} MB · ${item.status}`
                          : item.status}
                      </p>
                      {item.link && (
                        <button
                          onClick={() => navigate('share', item.link!.split('/').pop() || '')}
                          className="text-xs truncate block mt-1 text-left"
                          style={{ color: accent }}
                        >
                          {item.link}
                        </button>
                      )}
                      {item.error && <p className="text-xs text-red-400 mt-0.5">{item.error}</p>}
                    </div>
                    <button
                      onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
                      className="text-xs text-neutral-500 hover:text-white"
                    >
                      remove
                    </button>
                  </div>
                  <input
                    value={item.note}
                    onChange={(e) =>
                      setItems((p) =>
                        p.map((i) => (i.id === item.id ? { ...i, note: e.target.value } : i)),
                      )
                    }
                    placeholder="Optional margin note"
                    className="mt-2 w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !items.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl mt-7 relative"
            style={{ background: accent }}
          >
            {busy
              ? 'Quill publishing…'
              : items.length
                ? `Publish ${items.length} item${items.length === 1 ? '' : 's'}`
                : 'Add a note or file first'}
          </motion.button>
          <p className="text-xs text-neutral-500 text-center mt-3 relative">
            Discord embeds on every link · soft warnings only
          </p>
        </motion.div>
      </div>
    </div>
  );
}
