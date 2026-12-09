import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietApplePrismPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string; note?: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [title, setTitle] = useState('quiet apple prism');
  const [notes, setNotes] = useState<string[]>([]);

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    setNotes(arr.map(f => f.name));
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 45 * 1024 * 1024 ? 'Chunky prism. Sending may feel slow — never refused.' : '');
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string; note?: string}[] = [];
    try {
      await addFiles(files, 'apple-prism');
      for (let i = 0; i < Math.min(files.length, 8); i++) {
        const f = files[i];
        const res = await publishLocalFile(f, { 
          caption: notes[i] || title, 
          author: 'apple-prism',
          cardTitle: title,
          color: '#BF5AF2'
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
          initial={{ opacity: 0, y: 18 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-[#BF5AF2] text-sm font-medium mb-3 tracking-wide">quiet apple prism</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">files refract through the prism.</h1>
          <p className="text-neutral-400 text-lg mb-8">Drop local files. They settle into a living prism of frosted glass facets with staggered Apple-style springs. Shared title, per-file quiet notes, cool accent. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault.</p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="glass rounded-3xl p-12 text-center apple-card mb-6 cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <div className="text-6xl mb-4 opacity-50">◆</div>
          <p className="text-white font-medium text-lg">Drop into the prism</p>
          <p className="text-sm text-neutral-500 mt-2">Multiple files refract with quiet springs</p>
          {files.length > 0 && <p className="mt-4 text-sm text-[#BF5AF2]">{files.length} in prism</p>}
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="shared title"
          className="w-full mb-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#BF5AF2]/50"
        />

        {files.length > 0 && (
          <div className="space-y-2 mb-4">
            {files.map((f, i) => (
              <input
                key={i}
                value={notes[i] || ''}
                onChange={(e) => {
                  const next = [...notes];
                  next[i] = e.target.value;
                  setNotes(next);
                }}
                placeholder={`note for ${f.name}`}
                className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-xs outline-none focus:border-[#BF5AF2]/40"
              />
            ))}
          </div>
        )}

        {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}

        <div className="flex justify-center gap-3 mb-8">
          <button 
            onClick={process} 
            disabled={!files.length || busy} 
            className="px-7 py-3 rounded-full bg-[#BF5AF2] text-white font-medium disabled:opacity-40 active:scale-95 transition"
          >
            {busy ? 'refracting…' : 'prism & share'}
          </button>
          <button onClick={() => navigate('vault')} className="px-6 py-3 rounded-full glass">vault</button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 12 }} 
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-3 sm:grid-cols-2"
            >
              {links.map((l, i) => (
                <motion.div 
                  key={l.url}
                  initial={{ opacity: 0, scale: 0.96, y: 8, rotate: -2 }} 
                  animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22, delay: i * 0.06 }}
                  className="glass rounded-2xl p-4 apple-card"
                >
                  <p className="text-sm text-white truncate mb-1">{l.name}</p>
                  {l.note && <p className="text-xs text-neutral-400 mb-2">{l.note}</p>}
                  <code className="text-xs text-[#BF5AF2] break-all">{l.url}</code>
                </motion.div>
              ))}
              <p className="text-xs text-neutral-500 text-center col-span-full">first link copied · Discord embeds ready</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
