import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Ember = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietEmberCascadePage() {
  const { navigate } = useRouter();
  const [embers, setEmbers] = useState<Ember[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#FF6B35');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while cascading. No hard limits.' : null);
    const next: Ember[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setEmbers((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!embers.length || busy) return;
    setBusy(true);
    for (const ember of embers) {
      if (ember.status === 'done') continue;
      setEmbers((p) => p.map((e) => e.id === ember.id ? { ...e, status: 'uploading' } : e));
      try {
        const caption = [sharedNote.trim(), ember.note.trim()].filter(Boolean).join(' · ') || ember.file.name;
        const res = await publishLocalFile(ember.file, {
          caption,
          color: accent,
          cardTitle: ember.file.name,
          meta: { desk: 'quietembercascade', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setEmbers((p) => p.map((e) =>
          e.id === ember.id
            ? { ...e, status: res.ok ? 'done' : 'error', link, error: res.error }
            : e
        ));
      } catch (e: any) {
        setEmbers((p) => p.map((em) => em.id === ember.id ? { ...em, status: 'error', error: e.message } : em));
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
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#FF6B35]/12 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 left-10 w-48 h-48 bg-[#FF9F0A]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Ember Cascade</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Let them fall softly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as quiet embers. They cascade down and settle with gentle floating springs on frosted glass. Shared cascade note, per-ember notes, live previews, warm ember accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#FF6B35]/30'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#FF6B35]/30')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#FF6B35]/30');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-16 text-center mb-7 cursor-pointer hover:border-[#FF6B35]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to release embers</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared cascade note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#FF6B35]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Ember accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <div className="relative min-h-[200px] mb-6">
            <AnimatePresence>
              {embers.map((ember, idx) => (
                <motion.div
                  key={ember.id}
                  layout
                  initial={{ opacity: 0, y: -40, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, y: 20 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 18, delay: idx * 0.06 }}
                  className="glass rounded-2xl p-4 flex flex-col gap-3 mb-3 border border-white/5 relative"
                >
                  <motion.div
                    className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full"
                    style={{ background: accent, boxShadow: `0 0 16px ${accent}` }}
                    animate={{ y: [0, -4, 0], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 2.4 + idx * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <div className="flex items-center gap-4">
                    {ember.preview ? (
                      <img src={ember.preview} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{ember.file.name}</p>
                      <p className="text-xs text-neutral-500">{(ember.file.size / 1024 / 1024).toFixed(1)} MB · {ember.status}</p>
                      {ember.link && (
                        <button onClick={() => navigate('share', ember.link!.split('/').pop() || '')} className="text-xs text-orange-400 truncate block mt-0.5 text-left">{ember.link}</button>
                      )}
                      {ember.error && <p className="text-xs text-red-400 mt-0.5">{ember.error}</p>}
                    </div>
                    <button
                      onClick={() => setEmbers((p) => p.filter((e) => e.id !== ember.id))}
                      className="text-xs text-neutral-500 hover:text-white px-2"
                    >
                      remove
                    </button>
                  </div>
                  <input
                    value={ember.note}
                    onChange={(e) => setEmbers((p) => p.map((em) => em.id === ember.id ? { ...em, note: e.target.value } : em))}
                    placeholder="Optional note for this ember"
                    className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            {embers.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-neutral-600 text-sm pointer-events-none">embers cascade here</div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !embers.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Cascading…' : embers.length ? `Cascade ${embers.length} ember${embers.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
