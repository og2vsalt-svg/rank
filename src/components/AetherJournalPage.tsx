import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function AetherJournalPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [accent, setAccent] = useState('#AF52DE');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<string[]>([]);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addAttachments = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large attachments — may feel slower. No hard limits.' : null);
    setAttachments((p) => [...p, ...arr]);
  }, []);

  const publish = async () => {
    if ((!title.trim() && !body.trim() && !attachments.length) || busy) return;
    setBusy(true);
    const newLinks: string[] = [];
    try {
      if (title.trim() || body.trim()) {
        const noteFile = new File([body || title], (title || 'journal-entry').replace(/\s+/g, '-') + '.txt', { type: 'text/plain' });
        const res = await publishLocalFile(noteFile, {
          caption: title || 'Journal entry',
          color: accent,
          cardTitle: title || 'Journal',
          meta: { desk: 'aetherjournal', type: 'note' },
        });
        if (res.ok && res.id) newLinks.push(shareUrls(res.id).app);
      }
      for (const file of attachments) {
        const res = await publishLocalFile(file, {
          caption: title || file.name,
          color: accent,
          cardTitle: file.name,
          meta: { desk: 'aetherjournal', type: 'attachment' },
        });
        if (res.ok && res.id) newLinks.push(shareUrls(res.id).app);
      }
      setLinks(newLinks);
    } catch (e) {
      console.error(e);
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
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#AF52DE]/10 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Aether Journal</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Write & attach.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Craft a quiet journal entry with optional local file attachments. Publishes the note and attachments separately to the public database. Shared title, living accent, soft size warnings only — never hard limits. Polished Discord embeds on every link. Sleek Apple spring animations.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Entry title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#AF52DE]/40 transition"
          />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your thoughts…"
            rows={6}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#AF52DE]/40 transition resize-none"
          />

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#AF52DE]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#AF52DE]/30');
              if (e.dataTransfer.files.length) addAttachments(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center mb-5 cursor-pointer hover:border-[#AF52DE]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Attach local files (optional)</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addAttachments(e.target.files)}
            />
          </div>

          {attachments.length > 0 && (
            <div className="mb-5 space-y-2">
              {attachments.map((f, i) => (
                <div key={i} className="flex justify-between text-sm text-neutral-400">
                  <span className="truncate">{f.name}</span>
                  <button onClick={() => setAttachments((p) => p.filter((_, j) => j !== i))} className="text-xs text-red-400">remove</button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Publishing…' : 'Publish entry'}
          </motion.button>

          {links.length > 0 && (
            <div className="mt-6 space-y-2">
              <p className="text-sm text-neutral-400">Published links (Discord-ready):</p>
              {links.map((l, i) => (
                <button key={i} onClick={() => navigate('share', l.split('/').pop() || '')} className="text-xs text-blue-400 block truncate text-left">{l}</button>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
