import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function ZenDropPage() {
  const { navigate } = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const [color, setColor] = useState('#30D158');
  const [busy, setBusy] = useState(false);
  const [embed, setEmbed] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const publish = async () => {
    if (!file) return;
    setBusy(true);
    const res = await publishLocalFile(file, { caption: note || 'zen drop', color, cardTitle: file.name });
    setBusy(false);
    if (res.ok && res.embed) {
      setEmbed(res.embed);
      setWarn(res.warn || null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-white pt-24 px-6">
      <div className="max-w-md mx-auto text-center">
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }} className="text-4xl font-semibold tracking-tight">Zen drop.</motion.h1>
        <p className="text-neutral-400 text-sm mt-2 mb-8">One file. One note. Soft springs. Polished embed.</p>

        <div className="glass rounded-[2rem] p-10 border-dashed border-2 border-white/10 cursor-pointer" onClick={() => ref.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); setFile(e.dataTransfer.files[0] || null); }}>
          <input ref={ref} type="file" hidden onChange={e => setFile(e.target.files?.[0] || null)} />
          <p>{file ? file.name : 'drop here'}</p>
        </div>

        {file && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-3">
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="note" className="w-full bg-white/5 rounded-xl px-4 py-2 text-sm" />
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="mx-auto w-8 h-8 rounded-full" />
            {file.size > 40 * 1024 * 1024 && <p className="text-amber-400 text-xs">large — may feel slow</p>}
            <button onClick={publish} disabled={busy} className="w-full py-3 bg-[#30D158] text-black rounded-full text-sm font-medium">{busy ? '…' : 'publish'}</button>
          </motion.div>
        )}

        {embed && (
          <div className="mt-6 glass rounded-2xl p-4 text-left text-sm">
            {warn && <p className="text-amber-400 text-xs mb-1">{warn}</p>}
            <a href={embed} className="text-[#30D158] break-all underline">{embed}</a>
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-10 text-sm text-neutral-500">← home</button>
      </div>
    </div>
  );
}
