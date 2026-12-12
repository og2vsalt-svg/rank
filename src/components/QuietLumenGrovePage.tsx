import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import Navbar from './Navbar';
import { useRouter } from './Router';

const ACCENTS = ['#0A84FF', '#30D158', '#FF9F0A', '#BF5AF2', '#64D2FF'];

export default function QuietLumenGrovePage() {
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<{ file: File; note: string }[]>([]);
  const [title, setTitle] = useState('');
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [uploading, setUploading] = useState(false);
  const [warn, setWarn] = useState('');
  const [results, setResults] = useState<{ id: string; name: string; embed: string }[]>([]);

  const totalSize = files.reduce((n, f) => n + f.file.size, 0);

  const onSelect = (list: FileList | null) => {
    const arr = Array.from(list || []);
    if (!arr.length) return;
    const next = [...files, ...arr.map((f) => ({ file: f, note: '' }))].slice(0, 16);
    setFiles(next);
    const size = next.reduce((n, f) => n + f.file.size, 0);
    setWarn(size > 50 * 1024 * 1024 ? 'The grove is large. Things may feel slower while it settles — no hard limit.' : '');
    setResults([]);
  };

  const setNote = (i: number, note: string) => {
    setFiles((prev) => prev.map((f, idx) => (idx === i ? { ...f, note } : f)));
  };

  const remove = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const plant = async () => {
    if (!files.length) return;
    setUploading(true);
    const out: { id: string; name: string; embed: string }[] = [];
    for (const item of files) {
      const caption = item.note || sharedNote || title;
      const res = await publishLocalFile(item.file, {
        caption,
        cardTitle: title || item.file.name,
        color: accent,
        meta: { note: item.note, shared: sharedNote },
      });
      if (res.ok && res.id) {
        out.push({ id: res.id, name: item.file.name, embed: shareUrls(res.id).embed });
      }
    }
    setResults(out);
    setUploading(false);
  };

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch {}
  };

  return (
    <div className="mesh min-h-screen text-white">
      <Navbar />
      <div className="pt-28 pb-24 px-5 sm:px-8 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[#30D158] text-sm font-medium tracking-wide mb-3">quiet lumen grove</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05] mb-4">
            plant a quiet grove.
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mb-10 leading-relaxed">
            Drop local files. Each settles as its own tree with a quiet note. They publish to the shared database with polished Discord embeds. Soft size warnings only. Different from the pure file vault.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); onSelect(e.dataTransfer.files); }}
              className="rounded-3xl border border-dashed border-white/15 bg-white/[0.03] backdrop-blur-xl p-12 text-center cursor-pointer hover:border-white/25 transition-all active:scale-[0.992]"
            >
              <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} className="text-5xl mb-4 opacity-80">🌳</motion.div>
              <p className="font-medium mb-1">drop files into the grove</p>
              <p className="text-sm text-neutral-500">any type · any size · up to 16 trees</p>
              <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => onSelect(e.target.files)} />
            </div>

            {warn && (
              <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-amber-300/90 text-sm text-center">
                {warn}
              </motion.p>
            )}

            {files.length > 0 && (
              <div className="space-y-3">
                <AnimatePresence>
                  {files.map((item, i) => (
                    <motion.div
                      key={item.file.name + i}
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 28, delay: i * 0.03 }}
                      className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 relative group backdrop-blur-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{item.file.name}</p>
                          <p className="text-[11px] text-neutral-500 mt-0.5">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                        </div>
                        <button onClick={() => remove(i)} className="w-6 h-6 rounded-full bg-white/10 text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center">×</button>
                      </div>
                      <textarea
                        value={item.note}
                        onChange={(e) => setNote(i, e.target.value)}
                        placeholder="quiet note for this tree…"
                        rows={2}
                        className="mt-3 w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#30D158]/40 transition resize-none"
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            <div className="space-y-4 pt-2">
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-neutral-500 mb-1.5 block">grove title</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="what this grove is called" className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#30D158]/50 transition" />
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-neutral-500 mb-1.5 block">shared quiet note</span>
                <textarea value={sharedNote} onChange={(e) => setSharedNote(e.target.value)} placeholder="a note that travels with the whole grove" rows={2} className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#30D158]/50 transition resize-none" />
              </label>
              <div>
                <span className="text-xs uppercase tracking-wider text-neutral-500 mb-2 block">accent</span>
                <div className="flex gap-2 flex-wrap">
                  {ACCENTS.map((c) => (
                    <button key={c} onClick={() => setAccent(c)} className={`w-8 h-8 rounded-full transition-all ${accent === c ? 'ring-2 ring-white ring-offset-2 ring-offset-black scale-110' : 'hover:scale-105'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>

            <button onClick={plant} disabled={!files.length || uploading} className="w-full py-3.5 rounded-full bg-[#30D158] text-black font-medium text-sm hover:bg-[#3AE168] active:scale-[0.98] transition disabled:opacity-50 disabled:pointer-events-none">
              {uploading ? 'planting…' : `plant ${files.length} tree${files.length === 1 ? '' : 's'}`}
            </button>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs uppercase tracking-wider text-neutral-500 mb-3">discord preview</p>
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#1c1c1e] shadow-2xl sticky top-28">
              <div className="h-1.5" style={{ background: accent }} />
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2 text-xs text-neutral-400">
                  <div className="w-5 h-5 rounded-full bg-white/10" />
                  rankvault · grove
                </div>
                <h3 className="font-semibold text-[15px] leading-snug mb-1">{title || 'untitled grove'}</h3>
                <p className="text-[13px] text-neutral-400 line-clamp-2">{sharedNote || 'a quiet grove of files'}</p>
                {files.length > 0 && <p className="text-[11px] text-neutral-500 mt-2">{files.length} tree{files.length === 1 ? '' : 's'}</p>}
              </div>
            </div>

            <AnimatePresence>
              {results.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} className="mt-6 space-y-3">
                  {results.map((r) => (
                    <div key={r.id} className="p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                      <p className="text-xs font-medium truncate mb-2">{r.name}</p>
                      <div className="flex gap-2">
                        <input readOnly value={r.embed} className="flex-1 bg-black/40 rounded-xl px-2 py-1.5 text-[10px] font-mono" />
                        <button onClick={() => copy(r.embed)} className="px-3 py-1.5 rounded-xl bg-white text-black text-xs font-medium hover:bg-neutral-200 active:scale-95">copy</button>
                      </div>
                      <button onClick={() => navigate('s', r.id)} className="mt-1.5 text-[11px] text-[#30D158] hover:underline">open →</button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
