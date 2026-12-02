import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud } from 'lucide-react';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function VaultDropPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState('');
  const [links, setLinks] = useState<string[]>([]);
  const [softWarn, setSoftWarn] = useState('');

  const handleFiles = useCallback((list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    const oversized = arr.some(f => f.size > 25 * 1024 * 1024);
    setSoftWarn(oversized ? 'Some files are large. Progress may feel gradual. No hard limits applied.' : '');
    setFiles(prev => [...prev, ...arr]);
  }, []);

  const drop = async () => {
    if (!files.length) return;
    setStatus('publishing…');
    const newLinks: string[] = [];
    for (const file of files) {
      const res = await publishLocalFile(file, {
        caption: caption || file.name,
        cardTitle: file.name,
        meta: { source: 'vaultdrop' }
      });
      if (res.ok && res.embed) newLinks.push(res.embed);
    }
    setLinks(newLinks);
    setStatus('done');
    setFiles([]);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <main className="pt-28 pb-16 px-5 max-w-2xl mx-auto">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 22 }}
          className="glass rounded-[28px] p-8 md:p-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <UploadCloud className="text-[#0A84FF]" size={28} />
            <h1 className="text-3xl font-semibold tracking-tight">Vault Drop</h1>
          </div>
          <p className="text-neutral-400 text-sm mb-8">Central file hosting. Drop locals, publish to the database, receive Discord-ready links. Soft notes only.</p>

          <div
            className="border border-dashed border-white/20 rounded-2xl p-10 text-center mb-6 hover:border-white/40 transition"
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
          >
            <p className="text-neutral-300 mb-3">Drop files or</p>
            <label className="px-5 py-2 rounded-full bg-white/10 text-sm cursor-pointer hover:bg-white/15 transition">
              browse
              <input type="file" multiple hidden onChange={e => handleFiles(e.target.files)} />
            </label>
            {files.length > 0 && <p className="mt-4 text-xs text-neutral-500">{files.length} file{files.length > 1 ? 's' : ''} ready</p>}
          </div>

          <input
            className="w-full mb-4 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/40"
            placeholder="shared caption"
            value={caption}
            onChange={e => setCaption(e.target.value)}
          />

          {softWarn && <p className="text-xs text-amber-300 mb-4">{softWarn}</p>}

          <button
            onClick={drop}
            disabled={!files.length || status === 'publishing…'}
            className="w-full py-3.5 rounded-2xl bg-[#0A84FF] text-white text-sm font-medium disabled:opacity-50 hover:brightness-105 active:scale-[0.98] transition"
          >
            {status === 'publishing…' ? status : 'publish to vault'}
          </button>

          {links.length > 0 && (
            <div className="mt-6 space-y-2">
              <p className="text-xs text-neutral-400">share links (Discord embeds ready):</p>
              {links.map((l, i) => (
                <a key={i} href={l} target="_blank" rel="noreferrer" className="block text-sm text-[#0A84FF] truncate hover:underline">{l}</a>
              ))}
            </div>
          )}
        </motion.section>
      </main>
    </div>
  );
}
