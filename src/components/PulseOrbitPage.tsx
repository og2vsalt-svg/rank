import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function PulseOrbitPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [title, setTitle] = useState('Pulse Orbit');

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    setNotes(arr.map(f => f.name));
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 40 * 1024 * 1024 ? 'Large drop. Sending may feel slow — never refused.' : '');
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string}[] = [];
    try {
      await addFiles(files, 'pulseorbit');
      for (let i = 0; i < Math.min(files.length, 8); i++) {
        const f = files[i];
        const res = await publishLocalFile(f, { 
          caption: notes[i] || title, 
          author: 'pulseorbit',
          color: accent,
          cardTitle: title
        });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: f.name, url: u.embed });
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
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
          <p className="text-[#0a84ff] text-sm font-medium mb-3 tracking-wide">pulse orbit</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">living orbital drop.</h1>
          <p className="text-neutral-400 text-lg mb-8">Files settle into a soft pulsing orbit with staggered Apple springs. Per-file notes. Soft size warnings only. Every link ships with a polished Discord embed.</p>
        </motion.div>

        <div className="flex gap-4 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title"
            className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0a84ff]/50"
          />
          <input
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
          />
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="glass rounded-3xl p-12 text-center apple-card mb-5 cursor-pointer relative overflow-hidden"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <motion.div 
            animate={{ scale: [1, 1.05, 1] }} 
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="text-5xl mb-3 opacity-60"
          >◯</motion.div>
          <p className="text-white font-medium">Drop files into the orbit</p>
          <p className="text-sm text-neutral-500 mt-1">They pulse and settle with spring motion</p>
          {files.length > 0 && <p className="mt-3 text-sm" style={{ color: accent }}>{files.length} in orbit</p>}
        </div>

        {files.length > 0 && (
          <div className="space-y-2 mb-6">
            {files.map((f, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 20 }}
                className="glass rounded-2xl p-3 flex gap-3 items-center"
              >
                <span className="text-xs text-neutral-500 w-8">{i+1}</span>
                <span className="text-sm text-white truncate flex-1">{f.name}</span>
                <input
                  value={notes[i] || ''}
                  onChange={(e) => {
                    const n = [...notes];
                    n[i] = e.target.value;
                    setNotes(n);
                  }}
                  placeholder="quiet note"
                  className="flex-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
                />
              </motion.div>
            ))}
          </div>
        )}

        {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}

        <div className="flex justify-center gap-3 mb-8">
          <button 
            onClick={process} 
            disabled={!files.length || busy} 
            className="px-6 py-3 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition"
            style={{ boxShadow: `0 0 20px ${accent}40` }}
          >
            {busy ? 'orbiting…' : 'publish orbit'}
          </button>
          <button onClick={() => navigate('vault')} className="px-6 py-3 rounded-full glass">vault</button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              {links.map((l) => (
                <div key={l.url} className="glass rounded-2xl p-4">
                  <p className="text-sm text-white truncate mb-1">{l.name}</p>
                  <code className="text-xs break-all" style={{ color: accent }}>{l.url}</code>
                </div>
              ))}
              <p className="text-xs text-neutral-500 text-center">first link copied · Discord-ready</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
