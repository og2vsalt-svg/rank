import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietSilkPrismPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string; note: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [title, setTitle] = useState('quiet silk prism');
  const [accent, setAccent] = useState('#BF5AF2');

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    setNotes(arr.map(() => ''));
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 70 * 1024 * 1024 ? 'Silk folds large. Upload may feel slow — never refused.' : '');
  };

  const updateNote = (i: number, v: string) => {
    const next = [...notes];
    next[i] = v;
    setNotes(next);
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string; note: string}[] = [];
    try {
      await addFiles(files, 'silkprism');
      for (let i = 0; i < Math.min(files.length, 7); i++) {
        const f = files[i];
        const res = await publishLocalFile(f, {
          caption: notes[i] || title,
          author: 'silk prism',
          color: accent,
          cardTitle: title,
          meta: { silkPrism: true, fold: i },
        });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: f.name, url: u.embed, note: notes[i] });
        }
      }
      setLinks(newLinks);
      if (newLinks[0]) try { await navigator.clipboard.writeText(newLinks[0].url); } catch {}
    } catch (e: any) {
      setWarning(e?.message || 'issue');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[#bf5af2] text-sm font-medium mb-3 tracking-wide">silk prism</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">quiet silk prism</h1>
          <p className="text-neutral-400 text-lg mb-8">Drop local files. They fold into a living silk prism of frosted glass panels with staggered Apple-style springs. Shared title, per-file quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link.</p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="glass rounded-3xl p-12 text-center apple-card mb-6 cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <div className="text-6xl mb-4 opacity-50">✦</div>
          <p className="text-white font-medium text-lg">Drop files into the silk</p>
          <p className="text-sm text-neutral-500 mt-2">Panels fold with quiet springs</p>
          {files.length > 0 && <p className="mt-4 text-sm text-[#bf5af2]">{files.length} panels selected</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="silk title"
            className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#bf5af2]/50"
          />
          <input
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="h-12 w-full rounded-2xl bg-white/5 border border-white/10 cursor-pointer"
          />
        </div>

        {files.length > 0 && (
          <div className="space-y-3 mb-6">
            {files.slice(0, 7).map((f, i) => (
              <div key={i} className="glass rounded-2xl p-4 flex gap-4 items-center">
                <div className="w-9 h-9 rounded-lg rotate-12" style={{ background: accent + '44' }} />
                <div className="flex-1">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <input
                    value={notes[i] || ''}
                    onChange={(e) => updateNote(i, e.target.value)}
                    placeholder="quiet note for this panel"
                    className="mt-1 w-full bg-transparent text-xs text-neutral-400 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}

        <div className="flex justify-center gap-3 mb-8">
          <button
            onClick={process}
            disabled={!files.length || busy}
            className="px-7 py-3 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition"
          >
            {busy ? 'folding…' : 'publish silk prism'}
          </button>
          <button onClick={() => navigate('vault')} className="px-6 py-3 rounded-full glass">vault</button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-2 gap-4"
            >
              {links.map((l) => (
                <div key={l.url} className="glass rounded-2xl p-5">
                  <p className="text-sm text-white truncate mb-1">{l.name}</p>
                  {l.note && <p className="text-xs text-neutral-400 mb-2">{l.note}</p>}
                  <code className="text-xs text-[#bf5af2] break-all">{l.url}</code>
                </div>
              ))}
              <p className="col-span-full text-xs text-neutral-500 text-center mt-2">first link copied · Discord embeds ready</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
