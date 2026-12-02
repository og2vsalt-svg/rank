import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function QuietThreadPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<{ file?: File; note?: string; accent?: string }[]>([{}]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ id: string; embed: string; name: string; warn?: string | null }[]>([]);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    listPublicShares(8).then(setRecent).catch(() => {});
  }, []);

  const addItem = () => setItems((prev) => [...prev, {}]);

  const updateItem = (i: number, patch: Partial<(typeof items)[0]>) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };

  const onFile = (i: number, list: FileList | null) => {
    if (!list?.[0]) return;
    updateItem(i, { file: list[0] });
  };

  const publish = async () => {
    const valid = items.filter((it) => it.file || (it.note && it.note.trim()));
    if (!valid.length) return;
    setBusy(true);
    setError('');
    setResults([]);
    const threadId = Date.now().toString(36);
    const outs: typeof results = [];
    for (let i = 0; i < valid.length; i++) {
      const it = valid[i];
      if (it.file) {
        const res = await publishLocalFile(it.file, {
          caption: it.note?.trim() || sharedTitle || undefined,
          color: it.accent || '#0A84FF',
          cardTitle: it.file.name,
          meta: { thread: threadId, position: i + 1, total: valid.length, desk: 'quietthread' },
        });
        if (res.ok && res.id && res.embed) {
          outs.push({ id: res.id, embed: res.embed, name: it.file.name, warn: res.warn });
        } else {
          setError(res.error || `could not publish ${it.file.name}`);
          break;
        }
      } else if (it.note) {
        const blob = new Blob([it.note], { type: 'text/plain' });
        const file = new File([blob], `note-${i + 1}.txt`, { type: 'text/plain' });
        const res = await publishLocalFile(file, {
          caption: sharedTitle || undefined,
          color: it.accent || '#0A84FF',
          cardTitle: `Note ${i + 1}`,
          meta: { thread: threadId, position: i + 1, total: valid.length, note: true, desk: 'quietthread' },
        });
        if (res.ok && res.id && res.embed) {
          outs.push({ id: res.id, embed: res.embed, name: `Note ${i + 1}`, warn: res.warn });
        } else {
          setError(res.error || 'could not publish note');
          break;
        }
      }
    }
    setResults(outs);
    setBusy(false);
    if (outs.length) listPublicShares(8).then(setRecent).catch(() => {});
  };

  const hasLarge = items.some((it) => it.file && it.file.size > 40 * 1024 * 1024);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">quiet thread</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Sequential sharing.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">
            Compose a living sequence of local files and short notes. Soft size warnings only. Every link ships with polished Discord embeds.
          </p>
        </div>

        <input
          value={sharedTitle}
          onChange={(e) => setSharedTitle(e.target.value)}
          placeholder="Shared thread title (optional)"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        <div className="space-y-4">
          {items.map((it, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-5 space-y-3"
            >
              <p className="text-xs text-neutral-500">Step {i + 1}</p>
              <div
                onClick={() => inputRefs.current[i]?.click()}
                className="border border-dashed border-white/15 rounded-2xl p-6 text-center cursor-pointer hover:border-white/30 transition"
              >
                <input
                  ref={(el) => (inputRefs.current[i] = el)}
                  type="file"
                  className="hidden"
                  onChange={(e) => onFile(i, e.target.files)}
                />
                <p className="text-sm text-neutral-300">{it.file ? it.file.name : 'Drop or click for a file'}</p>
                {it.file && <p className="text-xs text-neutral-500 mt-1">{(it.file.size / 1024 / 1024).toFixed(1)} MB</p>}
              </div>
              <textarea
                value={it.note || ''}
                onChange={(e) => updateItem(i, { note: e.target.value })}
                placeholder="Optional note for this step"
                className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600 min-h-[60px]"
              />
              <div className="flex items-center gap-3">
                <span className="text-xs text-neutral-500">Accent</span>
                <input
                  type="color"
                  value={it.accent || '#0A84FF'}
                  onChange={(e) => updateItem(i, { accent: e.target.value })}
                  className="w-8 h-8 rounded-full border-0 cursor-pointer"
                />
              </div>
            </motion.div>
          ))}
        </div>

        <button onClick={addItem} className="w-full py-3 glass rounded-full text-sm text-neutral-300 hover:text-white">
          Add another step
        </button>

        {hasLarge && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400/90 text-xs text-center">
            Some files are large — uploading may feel slow. No hard limits.
          </motion.p>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={busy || !items.some((it) => it.file || it.note)}
          onClick={publish}
          className="w-full py-4 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40 transition-opacity"
        >
          {busy ? 'Threading quietly…' : 'Publish thread links'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="text-xs text-neutral-500 text-center">Discord-ready thread links</p>
              {results.map((r) => (
                <div key={r.id} className="glass rounded-3xl p-4 space-y-2">
                  <p className="text-xs text-neutral-400">{r.name}</p>
                  <p className="text-sm text-white break-all">{r.embed}</p>
                  {r.warn && <p className="text-xs text-amber-400">{r.warn}</p>}
                  <div className="flex gap-2">
                    <button onClick={() => navigator.clipboard.writeText(r.embed)} className="flex-1 py-2 glass rounded-full text-xs">Copy</button>
                    <button onClick={() => navigate('share', r.id)} className="flex-1 py-2 bg-white/10 rounded-full text-xs">Open</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {recent.length > 0 && (
          <div className="pt-8">
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Recent quiet arrivals</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recent.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -2 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left"
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{s.caption || 'shared quietly'}</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
