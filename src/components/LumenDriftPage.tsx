import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Item = {
  file: File;
  preview: string | null;
  status: 'idle' | 'uploading' | 'done' | 'error';
  link: string | null;
  error: string | null;
  warn: string | null;
};

export default function LumenDriftPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const next: Item[] = Array.from(list).map((f) => {
      const mb = f.size / 1024 / 1024;
      return {
        file: f,
        preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
        status: 'idle',
        link: null,
        error: null,
        warn: mb > 40 ? `Large drop (${mb.toFixed(1)} MB) — may feel slow. No hard limits.` : null,
      };
    });
    setItems((prev) => [...prev, ...next]);
  }, []);

  const publishAll = async () => {
    if (!items.length || busy) return;
    setBusy(true);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.status === 'done') continue;
      setItems((prev) => prev.map((p, idx) => (idx === i ? { ...p, status: 'uploading', error: null } : p)));
      try {
        const res = await publishLocalFile(it.file, {
          caption: caption.trim() || it.file.name,
          color,
          cardTitle: it.file.name,
          meta: { desk: 'lumendrift', index: i + 1, total: items.length },
        });
        if (res.ok && res.id) {
          setItems((prev) =>
            prev.map((p, idx) =>
              idx === i
                ? { ...p, status: 'done', link: shareUrls(res.id!).app, warn: res.warn || p.warn }
                : p,
            ),
          );
        } else {
          setItems((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, status: 'error', error: res.error || 'upload failed' } : p,
            ),
          );
        }
      } catch (e: any) {
        setItems((prev) =>
          prev.map((p, idx) =>
            idx === i ? { ...p, status: 'error', error: e?.message || 'failed' } : p,
          ),
        );
      }
    }
    setBusy(false);
  };

  const doneCount = items.filter((i) => i.status === 'done').length;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 78, damping: 22 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#64D2FF] mb-3 uppercase">Lumen Drift</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Files drift in sequence.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10">
            Drop several local files. They publish one after another with live progress. Soft size warnings only. Every link ships with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <motion.div
            whileHover={{ scale: 1.005 }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-white/15 rounded-[28px] p-12 text-center mb-7 cursor-pointer hover:border-[#64D2FF]/50 transition-all bg-black/10"
          >
            <p className="text-neutral-200 text-[16px] font-medium">Drop files here</p>
            <p className="text-neutral-500 text-sm mt-2">or click to choose · multi select</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files?.length && addFiles(e.target.files)}
            />
          </motion.div>

          <div className="flex items-center gap-3 mb-5">
            <label className="text-xs text-neutral-500 shrink-0">Accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 rounded-xl border border-white/10 bg-transparent cursor-pointer"
            />
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Optional shared caption for the drift"
            rows={2}
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#64D2FF]/40 transition resize-none"
          />

          <AnimatePresence>
            {items.length > 0 && (
              <motion.ul
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3 mb-7"
              >
                {items.map((it, idx) => (
                  <motion.li
                    key={`${it.file.name}-${idx}`}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 rounded-2xl bg-black/25 border border-white/5 px-4 py-3"
                  >
                    {it.preview ? (
                      <img src={it.preview} alt="" className="w-11 h-11 rounded-xl object-cover" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-white truncate">{it.file.name}</p>
                      <p className="text-xs text-neutral-500">
                        {(it.file.size / 1024 / 1024).toFixed(1)} MB
                        {it.warn ? ' · large' : ''}
                        {it.status === 'uploading' ? ' · drifting…' : ''}
                        {it.status === 'done' ? ' · still' : ''}
                        {it.status === 'error' ? ` · ${it.error}` : ''}
                      </p>
                      {it.link && (
                        <button
                          onClick={() => navigate('share', it.link!.split('/').pop() || '')}
                          className="text-xs text-[#64D2FF] mt-1 hover:underline"
                        >
                          {it.link}
                        </button>
                      )}
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          {items.some((i) => i.warn) && (
            <p className="text-[13px] text-amber-300/90 mb-5 text-center">
              One or more large drops may feel slow while uploading. No hard limits.
            </p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publishAll}
            disabled={!items.length || busy}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#64D2FF] to-[#0A84FF]"
          >
            {busy
              ? `Drifting… ${doneCount}/${items.length}`
              : doneCount === items.length && items.length
                ? 'Drift complete'
                : 'Start drift'}
          </motion.button>

          <p className="text-xs text-neutral-500 text-center mt-5">Discord embeds on every resulting link</p>
        </motion.div>
      </div>
    </div>
  );
}
