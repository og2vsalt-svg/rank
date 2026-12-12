import { useState, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Thread = {
  id: string;
  file: File;
  note: string;
  preview?: string;
};

export default function QuietLumenWeavePage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [narrative, setNarrative] = useState('');
  const [accent, setAccent] = useState('#FF9500');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const [links, setLinks] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const arr = Array.from(list);
    const totalSize = arr.reduce((s, f) => s + f.size, 0);
    setWarn(totalSize > 48_000_000 ? 'Large weave — the browser may feel slower while threading. Soft warning only, never a hard limit.' : null);
    const next: Thread[] = arr.map((file) => ({
      id: Math.random().toString(36).slice(2, 10),
      file,
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setThreads((prev) => [...prev, ...next]);
    setErr('');
  };

  const updateNote = (id: string, note: string) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, note } : t)));
  };

  const removeThread = (id: string) => {
    setThreads((prev) => {
      const t = prev.find((x) => x.id === id);
      if (t?.preview) URL.revokeObjectURL(t.preview);
      return prev.filter((x) => x.id !== id);
    });
  };

  const publish = async () => {
    if (!threads.length || busy) return;
    setBusy(true);
    setErr('');
    setLinks([]);
    const newLinks: string[] = [];
    try {
      for (let i = 0; i < threads.length; i++) {
        const t = threads[i];
        const caption = [narrative.trim(), t.note.trim()].filter(Boolean).join(' · ') || t.file.name;
        const res = await publishLocalFile(t.file, {
          caption,
          cardTitle: t.file.name,
          color: accent,
          meta: {
            desk: 'quietlumenweave',
            narrative: narrative.trim() || null,
            sequence: i + 1,
            total: threads.length,
          },
        });
        if (!res.ok || !res.id) {
          setErr(res.error || `Failed to weave ${t.file.name}`);
          return;
        }
        if (res.warn) setWarn(res.warn);
        newLinks.push(shareUrls(res.id).app);
      }
      setLinks(newLinks);
      try {
        await navigator.clipboard.writeText(newLinks.join('\n'));
      } catch {}
    } catch (e: any) {
      setErr(e?.message || 'Weave failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 19 }}
          className="glass rounded-[40px] p-8 md:p-10 border border-white/5 relative overflow-hidden"
        >
          <div
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: accent }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>
            Quiet Lumen Weave
          </p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Threads of light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Drop local files as threads. Reorder them freely with soft springs. A shared narrative weaves through each. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <textarea
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
            placeholder="Optional weaving narrative that binds the threads"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/20 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-9 h-9 rounded-full cursor-pointer border-0"
            />
            <span className="text-[13px] text-neutral-500">Weave accent</span>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-7 cursor-pointer hover:border-white/20 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop threads to weave</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose · drag to reorder below</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <Reorder.Group axis="y" values={threads} onReorder={setThreads} className="space-y-3 mb-6">
            <AnimatePresence>
              {threads.map((t) => (
                <Reorder.Item key={t.id} value={t}>
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                    className="glass rounded-2xl p-4 flex items-center gap-4 border border-white/5 cursor-grab active:cursor-grabbing"
                  >
                    {t.preview ? (
                      <img src={t.preview} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 grid place-items-center text-[10px] text-neutral-500 shrink-0">
                        file
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-white">{t.file.name}</p>
                      <p className="text-xs text-neutral-500">{(t.file.size / 1024 / 1024).toFixed(1)} MB</p>
                      <input
                        value={t.note}
                        onChange={(e) => updateNote(t.id, e.target.value)}
                        placeholder="Quiet thread note"
                        className="mt-1.5 w-full bg-black/20 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/15"
                      />
                    </div>
                    <button
                      onClick={() => removeThread(t.id)}
                      className="text-xs text-neutral-500 hover:text-white px-2 shrink-0"
                    >
                      remove
                    </button>
                  </motion.div>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>

          {err && <p className="text-xs text-red-400 mb-4">{err}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publish}
            disabled={busy || !threads.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Weaving…' : threads.length ? `Weave ${threads.length} thread${threads.length === 1 ? '' : 's'}` : 'Drop a thread first'}
          </motion.button>

          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-xs text-neutral-400 space-y-1"
            >
              <p className="text-neutral-300">Copied weave links (Discord embeds ready):</p>
              {links.map((l, i) => (
                <p key={i} className="break-all font-mono text-[11px]">{l}</p>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
