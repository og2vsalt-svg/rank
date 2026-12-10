import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietLumenBloomPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string; accent: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [title, setTitle] = useState('');

  const accents = ['#0A84FF', '#30D158', '#FF9F0A', '#BF5AF2', '#FF375F', '#64D2FF'];

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 40 * 1024 * 1024 ? 'Larger bloom. May feel slow to open — never limited.' : '');
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string; accent: string}[] = [];
    try {
      await addFiles(files, 'bloom');
      for (let i = 0; i < Math.min(files.length, 8); i++) {
        const f = files[i];
        const accent = accents[i % accents.length];
        const res = await publishLocalFile(f, { 
          caption: title || f.name, 
          author: 'bloom',
          color: accent,
          cardTitle: title || 'Quiet Bloom'
        });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: f.name, url: u.embed, accent });
        }
      }
      setLinks(newLinks);
      if (newLinks[0]) try { await navigator.clipboard.writeText(newLinks[0].url); } catch {}
    } catch (e: any) {
      setWarning(e?.message || 'soft issue');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-5 max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm font-medium tracking-wide mb-3">quiet lumen bloom</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">files that open like petals.</h1>
          <p className="text-neutral-400 text-lg max-w-xl mx-auto">Drop local files. They settle into a living bloom of frosted glass cards with staggered Apple springs. Soft size warnings only. Polished Discord embeds on every link.</p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="glass rounded-[2rem] p-12 text-center apple-card mb-6 cursor-pointer border border-white/10"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <div className="text-6xl mb-4 opacity-70">🌸</div>
          <p className="text-white font-medium text-lg">Drop files to bloom</p>
          <p className="text-sm text-neutral-500 mt-2">They open outward with quiet springs</p>
          {files.length > 0 && <p className="mt-4 text-sm text-[#0A84FF]">{files.length} petals ready</p>}
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="shared title for the bloom (optional)"
          className="w-full mb-5 px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40 transition"
        />

        {warning && <p className="text-amber-300/90 text-sm mb-5 text-center">{warning}</p>}

        <div className="flex justify-center gap-3 mb-12">
          <button 
            onClick={process} 
            disabled={!files.length || busy} 
            className="px-7 py-3.5 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            {busy ? 'opening…' : 'bloom the files'}
          </button>
          <button onClick={() => navigate('vault')} className="px-6 py-3.5 rounded-full glass text-sm">vault</button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-3xl mx-auto"
            >
              {links.map((l, i) => (
                <motion.div
                  key={l.url}
                  initial={{ opacity: 0, scale: 0.6, rotate: -8 + i * 3 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ 
                    type: 'spring', 
                    stiffness: 180, 
                    damping: 14, 
                    delay: i * 0.07 
                  }}
                  className="glass rounded-2xl p-4 text-left border border-white/10"
                  style={{ boxShadow: `0 8px 32px ${l.accent}22` }}
                >
                  <div className="w-2 h-2 rounded-full mb-2" style={{ background: l.accent }} />
                  <p className="text-sm text-white truncate font-medium">{l.name}</p>
                  <code className="text-[10px] text-neutral-400 break-all mt-1 block">{l.url}</code>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {links.length > 0 && (
          <p className="text-xs text-neutral-500 text-center mt-8">first link copied · every share has a polished Discord embed</p>
        )}
      </div>
    </div>
  );
}
