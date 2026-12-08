import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

export default function QuietLumenEchoPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string; note: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#0A84FF');

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    setNotes(arr.map(() => ''));
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 80 * 1024 * 1024 ? 'Large collection. Echoing may feel slow — never refused.' : '');
  };

  const updateNote = (i: number, val: string) => {
    const next = [...notes];
    next[i] = val;
    setNotes(next);
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string; note: string}[] = [];
    try {
      await addFiles(files, 'quietlumenecho');
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const res = await publishLocalFile(f, {
          caption: notes[i] || sharedTitle || f.name,
          author: 'quiet lumen echo',
          cardTitle: sharedTitle || f.name,
          color: accent,
          meta: { echoIndex: i, total: files.length }
        });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: f.name, url: u.embed, note: notes[i] });
        }
      }
      setLinks(newLinks);
      if (newLinks[0]) try { await navigator.clipboard.writeText(newLinks[0].url); } catch {}
    } catch (e: any) {
      setWarning(e?.message || 'echo interrupted');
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
          className="text-center mb-10"
        >
          <p className="text-[#0A84FF] text-sm font-medium tracking-wide mb-2">quiet lumen echo</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-3">Echoes along a soft path.</h1>
          <p className="text-neutral-400 text-lg">Drop local files as sequential quiet echoes. Each carries its own note. Shared title and accent. Soft size warnings only. Polished Discord embeds on every link.</p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          className="glass rounded-[32px] p-12 text-center apple-card mb-6 cursor-pointer border border-white/5"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          <div className="text-6xl mb-4 opacity-50">✨</div>
          <p className="text-white font-medium text-lg">Drop files to echo</p>
          <p className="text-sm text-neutral-500 mt-1">They settle in quiet sequence</p>
          {files.length > 0 && <p className="mt-4 text-sm text-[#0A84FF]">{files.length} echoes ready</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="shared title (optional)"
            className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/50 text-white"
          />
          <input
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="w-full h-12 rounded-2xl bg-white/5 border border-white/10 cursor-pointer"
          />
        </div>

        {warning && <p className="text-amber-300 text-sm mb-4 text-center">{warning}</p>}

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 mb-8">
              {files.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.05 }}
                  className="glass rounded-2xl p-4 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-xl grid place-items-center text-xs" style={{ background: accent + '33', color: accent }}>{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{f.name}</p>
                    <input
                      value={notes[i] || ''}
                      onChange={(e) => updateNote(i, e.target.value)}
                      placeholder="quiet note for this echo"
                      className="w-full mt-1 bg-transparent text-xs text-neutral-400 outline-none border-b border-white/10 focus:border-[#0A84FF]/40"
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-center gap-3 mb-10">
          <button
            onClick={process}
            disabled={!files.length || busy}
            className="px-8 py-3.5 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition"
          >
            {busy ? 'echoing…' : 'publish echoes'}
          </button>
          <button onClick={() => navigate('vault')} className="px-6 py-3 rounded-full glass text-white">vault</button>
        </div>

        <AnimatePresence>
          {links.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              {links.map((l) => (
                <div key={l.url} className="glass rounded-2xl p-4">
                  <p className="text-sm text-white truncate mb-1">{l.name}</p>
                  {l.note && <p className="text-xs text-neutral-400 mb-1">{l.note}</p>}
                  <code className="text-xs text-[#0A84FF] break-all">{l.url}</code>
                </div>
              ))}
              <p className="text-xs text-neutral-500 text-center">first link copied · Discord embeds ready</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
