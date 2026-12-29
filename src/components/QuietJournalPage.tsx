import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Attachment = {
  file: File;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
};

export default function QuietJournalPage() {
  const { navigate } = useRouter();
  const [entry, setEntry] = useState('');
  const [title, setTitle] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [publishedLink, setPublishedLink] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large attachments — may feel slower while mapping. No hard limits.' : null);
    const next: Attachment[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
    }));
    setAttachments((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if ((!entry.trim() && !attachments.length) || busy) return;
    setBusy(true);
    setPublishedLink(null);

    // Publish the journal entry as a text share if present
    let noteLink: string | undefined;
    if (entry.trim()) {
      const noteBlob = new Blob([entry.trim()], { type: 'text/plain' });
      const noteFile = new File([noteBlob], (title.trim() || 'journal-entry') + '.txt', { type: 'text/plain' });
      try {
        const res = await publishLocalFile(noteFile, {
          caption: title.trim() || 'Quiet journal entry',
          color: accent,
          cardTitle: title.trim() || 'Journal',
          meta: { desk: 'quietjournal', type: 'note' },
        });
        if (res.ok && res.id) {
          noteLink = shareUrls(res.id).app;
          setPublishedLink(noteLink);
        }
      } catch (e) {
        console.error(e);
      }
    }

    // Publish attachments
    for (const att of attachments) {
      if (att.status === 'done') continue;
      setAttachments((p) => p.map((a) => a.id === att.id ? { ...a, status: 'uploading' } : a));
      try {
        const caption = [title.trim(), entry.trim().slice(0, 120)].filter(Boolean).join(' · ') || att.file.name;
        const res = await publishLocalFile(att.file, {
          caption,
          color: accent,
          cardTitle: att.file.name,
          meta: { desk: 'quietjournal', attachedTo: noteLink || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setAttachments((p) => p.map((a) =>
          a.id === att.id
            ? { ...a, status: res.ok ? 'done' : 'error', link, error: res.error }
            : a
        ));
      } catch (e: any) {
        setAttachments((p) => p.map((a) => a.id === att.id ? { ...a, status: 'error', error: e.message } : a));
      }
    }

    setBusy(false);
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
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#5AC8FA]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Journal</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Write and attach.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            A refined space for long-form notes with optional local file attachments. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted spring animations on frosted glass.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#5AC8FA]/40 transition"
          />

          <textarea
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="Write your quiet entry…"
            rows={8}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none leading-relaxed"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-10 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Attach local files (optional)</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {attachments.map((att) => (
              <motion.div
                key={att.id}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 210, damping: 23 }}
                className="glass rounded-2xl p-4 flex items-center gap-4 mb-3 border border-white/5"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-white">{att.file.name}</p>
                  <p className="text-xs text-neutral-500">{(att.file.size / 1024 / 1024).toFixed(1)} MB · {att.status}</p>
                  {att.link && (
                    <button onClick={() => navigate('share', att.link!.split('/').pop() || '')} className="text-xs text-blue-400 truncate block mt-0.5 text-left">{att.link}</button>
                  )}
                  {att.error && <p className="text-xs text-red-400 mt-0.5">{att.error}</p>}
                </div>
                <button
                  onClick={() => setAttachments((p) => p.filter((a) => a.id !== att.id))}
                  className="text-xs text-neutral-500 hover:text-white px-2"
                >
                  remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {publishedLink && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-4 glass rounded-2xl border border-white/10"
            >
              <p className="text-xs text-neutral-400 mb-1">Journal published</p>
              <button onClick={() => navigate('share', publishedLink.split('/').pop() || '')} className="text-sm text-[#5AC8FA] truncate block text-left">{publishedLink}</button>
            </motion.div>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || (!entry.trim() && !attachments.length)}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl mt-2"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : (entry.trim() || attachments.length) ? 'Publish journal' : 'Write or attach first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
