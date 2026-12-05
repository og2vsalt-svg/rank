import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

const PRISM = ['#0A84FF', '#AF52DE', '#FF9F0A', '#30D158', '#FF375F', '#64D2FF', '#BF5AF2'];

export default function QuietPrismFoldPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string; color: string}[]>([]);
  const [warning, setWarning] = useState('');

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 48 * 1024 * 1024 ? 'Dense prism. Transmission may feel slow — never refused.' : '');
    setLinks([]);
  };

  const updateNote = (i: number, v: string) => {
    setNotes((n) => ({ ...n, [i]: v }));
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string; color: string}[] = [];
    try {
      await addFiles(files, 'prism-fold');
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const color = PRISM[i % PRISM.length];
        const note = notes[i] || '';
        const res = await publishLocalFile(f, {
          caption: note || caption || f.name,
          author: title || 'prism fold',
          color,
          cardTitle: title ? `${title} · ${f.name}` : f.name,
          meta: { prism: true, fold: true, index: i },
        });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: f.name, url: u.embed, color });
        }
      }
      setLinks(newLinks);
      if (newLinks[0]) try { await navigator.clipboard.writeText(newLinks[0].url); } catch {}
    } catch (e: any) {
      setWarning(e?.message || 'fold slipped');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 17 }}
          className="mb-10 text-center"
        >
          <p className="text-[#BF5AF2] text-sm font-medium tracking-widest uppercase mb-3">quiet prism fold</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">files that fold through light.</h1>
          <p className="text-neutral-400 text-lg leading-relaxed">
            Drop local files. They settle in a living prism fold with staggered Apple springs and refracting color shifts. Attach a quiet note to each. Soft size warnings only. Every resulting link ships with a polished Discord embed.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="glass rounded-[2rem] p-12 text-center apple-card mb-6 cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <div className="text-6xl mb-4 opacity-50">◇</div>
          <p className="text-white font-medium text-lg">Drop files into the prism</p>
          <p className="text-sm text-neutral-500 mt-2">They arrive with soft delayed springs and color refraction</p>
          {files.length > 0 && <p className="mt-4 text-sm text-[#BF5AF2]">{files.length} facets ready</p>}
        </div>

        <div className="space-y-3 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title (optional)"
            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#BF5AF2]/40"
          />
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="shared caption (optional)"
            className="w-full px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#BF5AF2]/40"
          />
        </div>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3 mb-8"
            >
              {files.map((f, i) => (
                <motion.div
                  key={f.name + i}
                  initial={{ opacity: 0, rotateX: 12, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 15, delay: i * 0.06 }}
                  className="glass rounded-2xl p-4 flex items-center gap-4"
                >
                  <div
                    className="w-3 h-10 rounded-full shrink-0"
                    style={{ background: PRISM[i % PRISM.length] }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <input
                      value={notes[i] || ''}
                      onChange={(e) => updateNote(i, e.target.value)}
                      placeholder="quiet note for this facet"
                      className="mt-1.5 w-full bg-transparent text-xs text-neutral-400 outline-none placeholder:text-neutral-600"
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {warning && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-300/90 text-sm mb-5 text-center">
            {warning}
          </motion.p>
        )}

        <div className="flex justify-center gap-3 mb-10">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={process}
            disabled={!files.length || busy}
            className="px-7 py-3.5 rounded-full bg-white text-black font-medium text-sm disabled:opacity-40"
          >
            {busy ? 'folding…' : 'fold & share'}
          </motion.button>
          <button onClick={() => navigate('vault')} className="px-7 py-3.5 rounded-full glass text-sm">
            vault
          </button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              {links.map((l) => (
                <div key={l.url} className="glass rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
                    <p className="text-sm text-white truncate">{l.name}</p>
                  </div>
                  <code className="text-xs text-[#BF5AF2] break-all">{l.url}</code>
                </div>
              ))}
              <p className="text-xs text-neutral-500 text-center pt-2">first link copied · all ready for Discord</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
