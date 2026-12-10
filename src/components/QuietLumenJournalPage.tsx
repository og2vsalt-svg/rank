import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type JournalEntry = {
  id: string;
  title: string;
  body: string;
  file?: File;
  preview?: string;
  status: 'draft' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  createdAt: string;
};

export default function QuietLumenJournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | undefined>();

  const onFile = useCallback((f: File | null) => {
    setPendingFile(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f && f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined);
    if (f && f.size > 40_000_000) setWarn('Large attachment — may feel slower while publishing. No hard limits.');
    else setWarn(null);
  }, [preview]);

  const addEntry = async () => {
    if ((!title.trim() && !body.trim() && !pendingFile) || busy) return;
    const id = Math.random().toString(36).slice(2, 10);
    const entry: JournalEntry = {
      id,
      title: title.trim() || 'Untitled',
      body: body.trim(),
      file: pendingFile || undefined,
      preview,
      status: 'uploading',
      createdAt: new Date().toISOString(),
    };
    setEntries((p) => [entry, ...p]);
    setTitle('');
    setBody('');
    setPendingFile(null);
    setPreview(undefined);
    setBusy(true);

    try {
      if (pendingFile) {
        const caption = [title.trim(), body.trim()].filter(Boolean).join(' \u2014 ') || pendingFile.name;
        const res = await publishLocalFile(pendingFile, {
          caption,
          color: accent,
          cardTitle: title.trim() || pendingFile.name,
          meta: { desk: 'quietlumenjournal', journalBody: body.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setEntries((p) => p.map((e) => e.id === id ? { ...e, status: res.ok ? 'done' : 'error', link, error: res.error } : e));
      } else {
        // pure note — still create a share via text-as-caption if needed, or just local for now
        // For pure notes we can publish a tiny text file or skip; here we mark done with note only
        setEntries((p) => p.map((e) => e.id === id ? { ...e, status: 'done', link: undefined } : e));
      }
    } catch (e: any) {
      setEntries((p) => p.map((en) => en.id === id ? { ...en, status: 'error', error: e.message } : en));
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-16 w-72 h-72 bg-[#5AC8FA]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Lumen Journal</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Write quietly. Attach if you wish.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Compose journal entries with optional local file attachments. Each settles into a living vertical timeline of frosted glass cards with staggered Apple-style springs. Shared accent, soft size warnings only. Polished Discord embeds on file shares. Different from the pure file vault. All prior features remain fully intact.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Entry title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Quiet thoughts…"
            rows={4}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-5">
            <button
              onClick={() => fileRef.current?.click()}
              className="text-sm text-neutral-300 hover:text-white px-3 py-2 rounded-xl glass"
            >
              {pendingFile ? pendingFile.name : 'Attach local file (optional)'}
            </button>
            {pendingFile && (
              <button onClick={() => onFile(null)} className="text-xs text-neutral-500 hover:text-white">clear</button>
            )}
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] || null)}
            />
            {preview && <img src={preview} alt="" className="w-12 h-12 rounded-xl object-cover" />}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Journal accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={addEntry}
            disabled={busy || (!title.trim() && !body.trim() && !pendingFile)}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mb-8"
            style={{ background: accent }}
          >
            {busy ? 'Settling…' : 'Add entry'}
          </motion.button>

          <div className="relative">
            <div className="absolute left-[22px] top-0 bottom-0 w-px bg-white/10" />
            <AnimatePresence>
              {entries.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, x: -12, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 170, damping: 22, delay: idx * 0.03 }}
                  className="relative pl-12 mb-5"
                >
                  <div className="absolute left-[16px] top-5 w-3 h-3 rounded-full border-2 border-white/20" style={{ background: accent }} />
                  <div className="glass rounded-2xl p-5 border border-white/5">
                    <p className="text-sm font-medium text-white mb-1">{entry.title}</p>
                    {entry.body && <p className="text-sm text-neutral-300 mb-2 whitespace-pre-wrap">{entry.body}</p>}
                    {entry.preview && <img src={entry.preview} alt="" className="w-full max-h-48 object-cover rounded-xl mb-2" />}
                    {entry.file && !entry.preview && <p className="text-xs text-neutral-500 mb-1">{entry.file.name}</p>}
                    <p className="text-xs text-neutral-500">{new Date(entry.createdAt).toLocaleString()} · {entry.status}</p>
                    {entry.link && (
                      <a href={entry.link} target="_blank" rel="noreferrer" className="text-xs text-[#5AC8FA] truncate block mt-1">{entry.link}</a>
                    )}
                    {entry.error && <p className="text-xs text-red-400 mt-1">{entry.error}</p>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
