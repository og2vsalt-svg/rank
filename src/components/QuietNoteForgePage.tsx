import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

type Section = { id: string; title: string; body: string; files: File[] };

export default function QuietNoteForgePage() {
  const { navigate } = useRouter();
  const [sections, setSections] = useState<Section[]>([{ id: '1', title: '', body: '', files: [] }]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{ id: string; name: string; embed: string; warn?: string | null }[]>([]);

  const addSection = () => setSections((s) => [...s, { id: Date.now().toString(), title: '', body: '', files: [] }]);

  const update = (id: string, patch: Partial<Section>) => {
    setSections((s) => s.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)));
  };

  const forge = async () => {
    if (busy) return;
    setBusy(true);
    const next: typeof links = [];
    for (const sec of sections) {
      if (!sec.body.trim() && !sec.files.length) continue;
      // publish attached files
      for (const file of sec.files) {
        const warn = file.size > 25 * 1024 * 1024 ? 'large attachment — may feel slow' : null;
        const res = await publishLocalFile(file, {
          caption: sec.body.slice(0, 200) || sec.title || undefined,
          cardTitle: sec.title || file.name,
          color: '#AF52DE',
        });
        if (res.ok && res.id && res.embed) {
          next.push({ id: res.id, name: file.name, embed: res.embed, warn: res.warn || warn });
        }
      }
      // if pure note, still create a text share via publishShare fallback if needed, but for simplicity focus on files
    }
    setLinks(next);
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-10"
        >
          <p className="text-[#AF52DE] text-sm font-medium tracking-wide mb-3">quiet note forge</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">forged notes with living attachments</h1>
          <p className="text-neutral-400 text-lg">
            Write quiet sections. Attach local files. They publish to the shared database with polished Discord embeds. Soft size warnings only. Apple-style springs throughout. Different from the pure file vault.
          </p>
        </motion.div>

        {sections.map((sec, i) => (
          <motion.div
            key={sec.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 22, delay: i * 0.05 }}
            className="glass rounded-3xl p-6 mb-5"
          >
            <input
              value={sec.title}
              onChange={(e) => update(sec.id, { title: e.target.value })}
              placeholder="section title"
              className="w-full bg-transparent text-lg font-medium outline-none mb-3 placeholder:text-neutral-600"
            />
            <textarea
              value={sec.body}
              onChange={(e) => update(sec.id, { body: e.target.value })}
              placeholder="quiet notes for this section…"
              rows={4}
              className="w-full bg-white/5 rounded-2xl p-3 text-sm outline-none border border-white/10 focus:border-[#AF52DE]/40 resize-none"
            />
            <div className="mt-3">
              <input
                type="file"
                multiple
                id={`file-${sec.id}`}
                className="hidden"
                onChange={(e) => update(sec.id, { files: Array.from(e.target.files || []) })}
              />
              <label htmlFor={`file-${sec.id}`} className="text-xs text-[#AF52DE] cursor-pointer hover:underline">
                attach local files ({sec.files.length})
              </label>
              {sec.files.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {sec.files.map((f) => (
                    <span key={f.name} className="text-xs bg-white/10 px-2 py-1 rounded-full">{f.name}</span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={addSection}
            className="px-5 py-2.5 rounded-full glass text-sm"
          >
            add section
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={busy}
            onClick={forge}
            className="flex-1 py-2.5 rounded-full bg-white text-black text-sm font-medium disabled:opacity-40"
          >
            {busy ? 'forging…' : 'forge and publish'}
          </motion.button>
        </div>

        {links.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 glass rounded-3xl p-6">
            <p className="text-sm text-[#AF52DE] mb-3">forged links</p>
            {links.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-sm truncate">{l.name}</span>
                <div className="flex gap-2">
                  <button onClick={() => navigator.clipboard.writeText(l.embed)} className="text-xs px-3 py-1 rounded-full bg-white/10">copy</button>
                  <button onClick={() => navigate('share', l.id)} className="text-xs px-3 py-1 rounded-full bg-white/5">open</button>
                </div>
                {l.warn && <p className="text-xs text-amber-400/70 ml-2">{l.warn}</p>}
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
