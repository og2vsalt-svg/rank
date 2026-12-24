import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Entry = {
  id: string;
  title: string;
  body: string;
  file?: File;
  preview?: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function HorizonJournalPage() {
  const { navigate } = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [accent, setAccent] = useState('#FF9500');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const addEntry = () => {
    setEntries((p) => [...p, { id: Math.random().toString(36).slice(2, 10), title: '', body: '', status: 'queued' }]);
  };

  const attachFile = useCallback((list: FileList | File[]) => {
    const file = Array.from(list)[0];
    if (!file) return;
    const total = file.size;
    setWarn(total > 48_000_000 ? 'Large attachment — may feel slower. No hard limits.' : null);
    setCurrentFile(file);
  }, []);

  const publish = async () => {
    if (!entries.length || busy) return;
    setBusy(true);
    for (const entry of entries) {
      if (entry.status === 'done') continue;
      if (!entry.file && !currentFile) continue; // only publish if file attached somehow
      const fileToUse = entry.file || currentFile;
      if (!fileToUse) continue;
      setEntries((p) => p.map((e) => e.id === entry.id ? { ...e, status: 'uploading' } : e));
      try {
        const caption = [entry.title.trim(), entry.body.trim()].filter(Boolean).join(' · ') || fileToUse.name;
        const res = await publishLocalFile(fileToUse, {
          caption,
          color: accent,
          cardTitle: entry.title || fileToUse.name,
          meta: { desk: 'horizonjournal', title: entry.title, body: entry.body },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setEntries((p) => p.map((e) =>
          e.id === entry.id
            ? { ...e, status: res.ok ? 'done' : 'error', link, error: res.error, file: fileToUse }
            : e
        ));
      } catch (e: any) {
        setEntries((p) => p.map((en) => en.id === entry.id ? { ...en, status: 'error', error: e.message } : en));
      }
    }
    setBusy(false);
    setCurrentFile(null);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#FF9500]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>HorizonJournal</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Quiet entries.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Journal thoughts with optional local file attachments. Soft size warnings only — never hard limits. Polished Discord embeds on every shared link. Human-crafted Apple-style spring animations on frosted glass.
          </p>

          <div className="flex gap-3 mb-6">
            <button
              onClick={addEntry}
              className="flex-1 border border-white/10 rounded-2xl py-3 text-sm text-neutral-300 hover:bg-white/5 transition"
            >
              + entry
            </button>
            <button
              onClick={() => inputRef.current?.click()}
              className="flex-1 border border-white/10 rounded-2xl py-3 text-sm text-neutral-300 hover:bg-white/5 transition"
            >
              attach file
            </button>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(e) => e.target.files && attachFile(e.target.files)}
            />
          </div>

          {currentFile && (
            <p className="text-[13px] text-neutral-400 mb-4">Attached: {currentFile.name} ({(currentFile.size / 1024 / 1024).toFixed(1)} MB)</p>
          )}

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Horizon accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {entries.map((entry) => (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 210, damping: 23 }}
                className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5"
              >
                <input
                  value={entry.title}
                  onChange={(e) => setEntries((p) => p.map((en) => en.id === entry.id ? { ...en, title: e.target.value } : en))}
                  placeholder="Entry title"
                  className="w-full bg-transparent text-sm font-medium text-white placeholder:text-neutral-500 focus:outline-none"
                />
                <textarea
                  value={entry.body}
                  onChange={(e) => setEntries((p) => p.map((en) => en.id === entry.id ? { ...en, body: e.target.value } : en))}
                  placeholder="Write your thoughts…"
                  rows={3}
                  className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20 resize-none"
                />
                {entry.link && (
                  <button onClick={() => navigate('share', entry.link!.split('/').pop() || '')} className="text-xs text-orange-400 truncate text-left">{entry.link}</button>
                )}
                {entry.error && <p className="text-xs text-red-400">{entry.error}</p>}
                <button
                  onClick={() => setEntries((p) => p.filter((e) => e.id !== entry.id))}
                  className="self-end text-xs text-neutral-500 hover:text-white"
                >
                  remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !entries.length || !currentFile}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Journaling…' : currentFile ? `Share journal with file` : 'Attach a file to share'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
