import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function RibbonDeskPage() {
  const { addFiles, addText } = useVault();
  const { navigate } = useRouter();
  const [drops, setDrops] = useState<{ id: string; name: string; embed: string; warn?: string; kind: 'file' | 'note' }[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (!arr.length) return;
    setBusy(true);
    setWarn(null);
    const added = await addFiles(arr, 'ribbon');
    if (added.warn) setWarn(added.warn);
    for (const file of arr) {
      const res = await publishLocalFile(file, { caption: 'ribbon arrival', color: '#0A84FF' });
      if (res.ok && res.id) {
        setDrops(prev => [{ id: res.id!, name: file.name, embed: shareUrls(res.id!).embed, warn: res.warn || undefined, kind: 'file' }, ...prev].slice(0, 24));
      }
    }
    setBusy(false);
  }, [addFiles]);

  const handleNote = useCallback(async () => {
    if (!note.trim()) return;
    setBusy(true);
    const name = `ribbon-${Date.now().toString(36)}.txt`;
    const res = await addText(name, note, 'ribbon');
    if (res.ok) {
      const file = new File([note], name, { type: 'text/plain' });
      const pub = await publishLocalFile(file, { caption: note.slice(0, 120), color: '#0A84FF' });
      if (pub.ok && pub.id) {
        setDrops(prev => [{ id: pub.id!, name, embed: shareUrls(pub.id!).embed, warn: pub.warn || undefined, kind: 'note' }, ...prev].slice(0, 24));
      }
    }
    setNote('');
    setBusy(false);
  }, [note, addText]);

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-5">
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className="text-3xl font-semibold tracking-tight mb-2"
        >
          Ribbon Desk
        </motion.h1>
        <p className="text-neutral-400 text-sm mb-8">Drop files or short notes into a flowing ribbon. Each becomes a polished share link with Discord embeds. Soft size notes only.</p>

        <div
          className="glass rounded-3xl p-6 mb-6 border border-white/10"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="flex-1 rounded-2xl bg-white/10 hover:bg-white/15 px-4 py-3 text-sm transition active:scale-[0.98]"
            >
              {busy ? 'sending…' : 'drop or choose files'}
            </button>
            <input ref={fileRef} type="file" multiple className="hidden" onChange={e => e.target.files && handleFiles(e.target.files)} />
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="or type a short note…"
              className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#0A84FF]/50"
              onKeyDown={e => e.key === 'Enter' && handleNote()}
            />
            <button
              onClick={handleNote}
              disabled={busy || !note.trim()}
              className="rounded-2xl bg-[#0A84FF] px-5 py-3 text-sm font-medium disabled:opacity-40 active:scale-[0.98]"
            >
              add
            </button>
          </div>
          {warn && <p className="mt-3 text-xs text-amber-300/80">{warn}</p>}
        </div>

        <div className="relative">
          <AnimatePresence>
            {drops.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ type: 'spring', stiffness: 160, damping: 22, delay: i * 0.03 }}
                className="glass rounded-2xl p-4 mb-3 flex items-center justify-between border border-white/5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{d.name}</div>
                  <div className="text-[11px] text-neutral-500">{d.kind} · {d.warn || 'ready'}</div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <a href={d.embed} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15">
                    open
                  </a>
                  <button
                    onClick={() => navigator.clipboard.writeText(d.embed)}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] hover:bg-[#0A84FF]/30"
                  >
                    copy link
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {!drops.length && (
            <div className="text-center text-neutral-600 text-sm py-12">ribbon is quiet. drop something.</div>
          )}
        </div>

        <button onClick={() => navigate('home')} className="mt-8 text-xs text-neutral-500 hover:text-white">← back</button>
      </div>
    </div>
  );
}
